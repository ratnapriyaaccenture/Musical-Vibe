import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import morgan from 'morgan'
import mongoose from 'mongoose'
import { router } from './routes'
import { errorMiddleware } from './middleware/error.middleware'

async function connectDatabase() {
  const mongoUri = process.env.MONGODB_URI ?? 'mongodb://localhost:27017/musical-vibe'

  // Try real MongoDB first
  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 3000 })
    console.log('[db] Connected to MongoDB:', mongoUri)
    return
  } catch {
    console.log('[db] MongoDB not available — starting in-memory database for development...')
  }

  // Fallback: in-memory MongoDB (development only)
  try {
    const { MongoMemoryServer } = await import('mongodb-memory-server')
    const mongod = await MongoMemoryServer.create({
      instance: { launchTimeout: 120000 },
    })
    const uri = mongod.getUri()
    await mongoose.connect(uri)
    console.log('[db] In-memory MongoDB started at:', uri)
    console.log('[db] NOTE: Data will be lost on server restart. Set MONGODB_URI for persistence.')
  } catch (err) {
    console.error('[db] Failed to start in-memory MongoDB:', err)
    throw err
  }
}

export async function createApp() {
  const app = express()

  // ── Connect DB ────────────────────────────────────────────
  await connectDatabase()

  // ── Core middleware ───────────────────────────────────────
  app.use(helmet({ crossOriginEmbedderPolicy: false }))
  app.use(cors({
    origin: (origin, callback) => {
      const allowed = [
        process.env.FRONTEND_URL ?? 'http://localhost:5173',
        'http://localhost:5173',
        'http://localhost:5174',
        'http://localhost:5175',
      ]
      if (!origin || allowed.includes(origin)) callback(null, true)
      else callback(new Error('Not allowed by CORS'))
    },
    credentials: true,
  }))
  app.use(compression())
  app.use(morgan('dev'))

  // Raw body for Stripe webhooks (must come before express.json)
  app.use('/api/v1/webhooks/stripe', express.raw({ type: 'application/json' }))

  app.use(express.json({ limit: '10mb' }))
  app.use(express.urlencoded({ extended: true }))

  // ── Routes ────────────────────────────────────────────────
  app.use('/api/v1', router)

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', ts: new Date().toISOString() })
  })

  // ── Error handler ─────────────────────────────────────────
  app.use(errorMiddleware)

  return app
}
