import type { FastifyPluginAsync } from 'fastify'
import { prisma } from '../lib/prisma.js'

export const checklistRoutes: FastifyPluginAsync = async (app) => {
  const auth = { preHandler: [app.authenticate] }

  app.get('/api/checklist', auth, async (req) => {
    const user = req.user as { sub: string }
    const templates = await prisma.checklistTemplate.findMany({
      where: { userId: user.sub },
      include: { items: { orderBy: { sortOrder: 'asc' } } },
    })
    return { templates }
  })

  app.patch('/api/checklist/items/:id', auth, async (req, reply) => {
    const { id } = req.params as { id: string }
    const user = req.user as { sub: string }
    const item = await prisma.checklistItem.findFirst({
      where: { id },
      include: { template: true },
    })
    if (!item || item.template.userId !== user.sub) {
      return reply.status(404).send({ error: 'Not found' })
    }
    const updated = await prisma.checklistItem.update({
      where: { id },
      data: { done: !item.done },
    })
    return { item: updated }
  })
}
