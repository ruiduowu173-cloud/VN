import type { FastifyPluginAsync } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma.js'

const createSchema = z.object({
  category: z.string().min(1).max(50),
  vi: z.string().min(1),
  zh: z.string().min(1),
  pinyin: z.string().optional(),
})

export const phraseRoutes: FastifyPluginAsync = async (app) => {
  const auth = { preHandler: [app.authenticate] }

  app.get('/api/phrases/categories', auth, async (req) => {
    const user = req.user as { sub: string }
    const rows = await prisma.phrase.findMany({
      where: { userId: user.sub },
      select: { category: true },
      distinct: ['category'],
      orderBy: { category: 'asc' },
    })
    return { categories: rows.map((r) => r.category) }
  })

  app.get('/api/phrases', auth, async (req) => {
    const user = req.user as { sub: string }
    const { category, q, favorites } = req.query as {
      category?: string
      q?: string
      favorites?: string
    }
    const where: Record<string, unknown> = { userId: user.sub }
    if (category) where.category = category
    if (favorites === 'true') where.isFavorite = true
    if (q) {
      where.OR = [
        { vi: { contains: q } },
        { zh: { contains: q } },
        { pinyin: { contains: q } },
      ]
    }
    const phrases = await prisma.phrase.findMany({
      where,
      orderBy: [{ category: 'asc' }, { createdAt: 'asc' }],
    })
    return { phrases }
  })

  app.post('/api/phrases', auth, async (req, reply) => {
    const parsed = createSchema.safeParse(req.body)
    if (!parsed.success) return reply.status(400).send({ error: 'Invalid body' })
    const user = req.user as { sub: string }
    const phrase = await prisma.phrase.create({
      data: { ...parsed.data, userId: user.sub },
    })
    return reply.status(201).send({ phrase })
  })

  app.patch('/api/phrases/:id/favorite', auth, async (req, reply) => {
    const { id } = req.params as { id: string }
    const user = req.user as { sub: string }
    const existing = await prisma.phrase.findFirst({ where: { id, userId: user.sub } })
    if (!existing) return reply.status(404).send({ error: 'Not found' })
    const phrase = await prisma.phrase.update({
      where: { id },
      data: { isFavorite: !existing.isFavorite },
    })
    return { phrase }
  })
}
