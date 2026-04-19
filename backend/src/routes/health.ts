import type { FastifyPluginAsync } from 'fastify'
import { prisma } from '../lib/prisma.js'

export const healthRoutes: FastifyPluginAsync = async (app) => {
  app.get('/health', async () => ({ ok: true }))

  app.get('/ready', async (_req, reply) => {
    try {
      await prisma.$queryRaw`SELECT 1`
      return { ok: true, db: true }
    } catch {
      return reply.status(503).send({ ok: false, db: false })
    }
  })
}
