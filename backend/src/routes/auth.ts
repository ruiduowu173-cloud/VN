import type { FastifyPluginAsync } from 'fastify'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '../lib/prisma.js'

const loginBody = z.object({
  username: z.string().min(1).max(64),
  password: z.string().min(1).max(256),
})

export const authRoutes: FastifyPluginAsync = async (app) => {
  app.post('/auth/register', async (req, reply) => {
    const parsed = loginBody.safeParse(req.body)
    if (!parsed.success) {
      return reply.status(400).send({
        error: '请检查用户名和密码是否已填写',
        details: parsed.error.flatten(),
      })
    }
    const { username, password } = parsed.data

    const existingCount = await prisma.user.count()
    if (existingCount > 0) {
      return reply.status(403).send({ error: 'Registration disabled after first account' })
    }

    const passwordHash = await bcrypt.hash(password, 12)
    const user = await prisma.user.create({
      data: { username, passwordHash },
      select: { id: true, username: true, createdAt: true },
    })

    const token = await reply.jwtSign({ sub: user.id, username: user.username })
    return { token, user }
  })

  app.post('/auth/login', async (req, reply) => {
    const parsed = loginBody.safeParse(req.body)
    if (!parsed.success) {
      return reply.status(400).send({
        error: '请检查用户名和密码是否已填写',
        details: parsed.error.flatten(),
      })
    }
    const { username, password } = parsed.data

    const user = await prisma.user.findUnique({ where: { username } })
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return reply.status(401).send({ error: 'Invalid credentials' })
    }

    const token = await reply.jwtSign({ sub: user.id, username: user.username })
    return {
      token,
      user: { id: user.id, username: user.username, createdAt: user.createdAt },
    }
  })

  app.get(
    '/api/me',
    { preHandler: [app.authenticate] },
    async (req) => {
      const u = req.user as { sub: string; username: string }
      const user = await prisma.user.findUnique({
        where: { id: u.sub },
        select: { id: true, username: true, createdAt: true },
      })
      return { user }
    },
  )
}
