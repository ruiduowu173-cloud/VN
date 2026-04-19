import type { FastifyPluginAsync } from 'fastify'
import { prisma } from '../lib/prisma.js'

export const tripRoutes: FastifyPluginAsync = async (app) => {
  const auth = { preHandler: [app.authenticate] }

  app.get('/api/trips', auth, async (req) => {
    const user = req.user as { sub: string }
    const trips = await prisma.trip.findMany({
      where: { userId: user.sub },
      orderBy: { startDate: 'asc' },
      include: { _count: { select: { days: true } } },
    })
    return { trips }
  })

  app.get('/api/trips/:id', auth, async (req, reply) => {
    const { id } = req.params as { id: string }
    const user = req.user as { sub: string }
    const trip = await prisma.trip.findFirst({
      where: { id, userId: user.sub },
      include: {
        days: {
          orderBy: { dayIndex: 'asc' },
          include: { places: { orderBy: { sortOrder: 'asc' } } },
        },
      },
    })
    if (!trip) return reply.status(404).send({ error: 'Not found' })
    return { trip }
  })
}
