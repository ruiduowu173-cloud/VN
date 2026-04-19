import 'dotenv/config'
import Fastify from 'fastify'
import cors from '@fastify/cors'
import jwt from '@fastify/jwt'
import { healthRoutes } from './routes/health.js'
import { authRoutes } from './routes/auth.js'
import { phraseRoutes } from './routes/phrases.js'
import { expenseRoutes } from './routes/expenses.js'
import { tripRoutes } from './routes/trips.js'
import { checklistRoutes } from './routes/checklist.js'

const port = Number(process.env.PORT ?? 3000)
function requireEnv(name: string): string {
  const v = process.env[name]
  if (!v) throw new Error(`Missing ${name}`)
  return v
}
const jwtSecret = requireEnv('JWT_SECRET')

// Allow all localhost:5173+ ports in dev; in prod set FRONTEND_ORIGIN exactly
const frontendOrigin = process.env.FRONTEND_ORIGIN

async function build() {
  const app = Fastify({ logger: true })

  await app.register(cors, {
    origin: (origin, cb) => {
      // Allow requests with no origin (server-to-server, curl, etc.)
      if (!origin) return cb(null, true)
      // Allow any localhost / 127.0.0.1 port in development
      if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return cb(null, true)
      // Allow the explicitly configured production origin
      if (frontendOrigin && origin === frontendOrigin) return cb(null, true)
      cb(new Error(`CORS: origin ${origin} not allowed`), false)
    },
    credentials: true,
  })

  await app.register(jwt, {
    secret: jwtSecret,
  })

  app.decorate('authenticate', async function (req, reply) {
    try {
      await req.jwtVerify()
    } catch {
      reply.status(401).send({ error: 'Unauthorized' })
    }
  })

  await app.register(healthRoutes)
  await app.register(authRoutes)
  await app.register(phraseRoutes)
  await app.register(expenseRoutes)
  await app.register(tripRoutes)
  await app.register(checklistRoutes)

  return app
}

const app = await build()

try {
  await app.listen({ port, host: '0.0.0.0' })
} catch (err) {
  app.log.error(err)
  process.exit(1)
}

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (req: import('fastify').FastifyRequest, reply: import('fastify').FastifyReply) => Promise<void>
  }
}
