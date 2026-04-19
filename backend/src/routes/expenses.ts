import type { FastifyPluginAsync } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma.js'

const createExpenseSchema = z.object({
  amountVnd: z.number().positive(),
  category: z.string().optional(),
  note: z.string().optional(),
  spentAt: z.string().datetime().optional(),
})

const fxSchema = z.object({
  fromCode: z.string().length(3),
  toCode: z.string().length(3),
  rate: z.number().positive(),
  source: z.string().optional(),
})

export const expenseRoutes: FastifyPluginAsync = async (app) => {
  const auth = { preHandler: [app.authenticate] }

  app.get('/api/expenses', auth, async (req) => {
    const user = req.user as { sub: string }
    const { from, to } = req.query as { from?: string; to?: string }
    const where: Record<string, unknown> = { userId: user.sub }
    if (from || to) {
      const spentAt: Record<string, Date> = {}
      if (from) spentAt.gte = new Date(from)
      if (to) spentAt.lte = new Date(to)
      where.spentAt = spentAt
    }
    const expenses = await prisma.expense.findMany({
      where,
      orderBy: { spentAt: 'desc' },
    })
    const total = expenses.reduce((s, e) => s + Number(e.amountVnd), 0)
    return { expenses, total }
  })

  app.post('/api/expenses', auth, async (req, reply) => {
    const parsed = createExpenseSchema.safeParse(req.body)
    if (!parsed.success) return reply.status(400).send({ error: 'Invalid body' })
    const user = req.user as { sub: string }
    const expense = await prisma.expense.create({
      data: {
        userId: user.sub,
        amountVnd: parsed.data.amountVnd,
        category: parsed.data.category,
        note: parsed.data.note,
        spentAt: parsed.data.spentAt ? new Date(parsed.data.spentAt) : new Date(),
      },
    })
    return reply.status(201).send({ expense })
  })

  app.delete('/api/expenses/:id', auth, async (req, reply) => {
    const { id } = req.params as { id: string }
    const user = req.user as { sub: string }
    const existing = await prisma.expense.findFirst({ where: { id, userId: user.sub } })
    if (!existing) return reply.status(404).send({ error: 'Not found' })
    await prisma.expense.delete({ where: { id } })
    return { ok: true }
  })

  /* FX ------------------------------------------------------------------ */

  app.get('/api/fx/latest', auth, async (req, reply) => {
    const { from = 'CNY', to = 'VND' } = req.query as { from?: string; to?: string }
    const snap = await prisma.fxSnapshot.findFirst({
      where: { fromCode: from.toUpperCase(), toCode: to.toUpperCase() },
      orderBy: { createdAt: 'desc' },
    })
    if (!snap) return reply.status(404).send({ error: 'No FX snapshot found' })
    return { snapshot: snap }
  })

  app.post('/api/fx', auth, async (req, reply) => {
    const parsed = fxSchema.safeParse(req.body)
    if (!parsed.success) return reply.status(400).send({ error: 'Invalid body' })
    const user = req.user as { sub: string }
    const snap = await prisma.fxSnapshot.create({
      data: {
        userId: user.sub,
        fromCode: parsed.data.fromCode.toUpperCase(),
        toCode: parsed.data.toCode.toUpperCase(),
        rate: parsed.data.rate,
        source: parsed.data.source ?? 'manual',
      },
    })
    return reply.status(201).send({ snapshot: snap })
  })
}
