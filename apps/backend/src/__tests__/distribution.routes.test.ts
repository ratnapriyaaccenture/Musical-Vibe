import request from 'supertest'
import express from 'express'
import mongoose from 'mongoose'
import { connectTestDB, disconnectTestDB, clearTestDB } from './setup'
import jwt from 'jsonwebtoken'
import distributionRouter from '../routes/distribution.routes'
import { User } from '../models/user.model'
import { errorMiddleware } from '../middleware/error.middleware'

let token: string

const app = express()
app.use(express.json())
app.use('/api/v1/distribution', distributionRouter)
app.use(errorMiddleware)

beforeAll(async () => {
  await connectTestDB()
  const user = await User.create({ email: 'dist@test.com', passwordHash: 'hash', displayName: 'Dist User' })
  token = jwt.sign({ userId: user._id.toString(), email: 'dist@test.com' }, 'dev-secret', { expiresIn: '1h' })
})

afterAll(async () => {
  await disconnectTestDB()
})

// ─── POST /distribution ───────────────────────────────────────────────────────

describe('POST /api/v1/distribution', () => {
  it('creates a distribution with valid payload', async () => {
    const res = await request(app)
      .post('/api/v1/distribution')
      .set('Authorization', `Bearer ${token}`)
      .send({
        trackId: new mongoose.Types.ObjectId().toString(),
        platforms: ['spotify', 'apple_music'],
        releaseDate: '2026-06-01',
        label: 'Indie Label',
        explicit: false,
      })
    expect(res.status).toBe(201)
    expect(res.body.distribution).toHaveProperty('id')
    expect(res.body.distribution.platforms).toHaveLength(2)
    expect(res.body.distribution.platforms[0].status).toBe('pending')
  })

  it('returns 400 when trackId is missing', async () => {
    const res = await request(app)
      .post('/api/v1/distribution')
      .set('Authorization', `Bearer ${token}`)
      .send({ platforms: ['spotify'] })
    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(/trackId and platforms required/i)
  })

  it('returns 400 when platforms array is empty', async () => {
    const res = await request(app)
      .post('/api/v1/distribution')
      .set('Authorization', `Bearer ${token}`)
      .send({ trackId: new mongoose.Types.ObjectId().toString(), platforms: [] })
    expect(res.status).toBe(400)
  })

  it('returns 400 when platforms is missing', async () => {
    const res = await request(app)
      .post('/api/v1/distribution')
      .set('Authorization', `Bearer ${token}`)
      .send({ trackId: new mongoose.Types.ObjectId().toString() })
    expect(res.status).toBe(400)
  })

  it('returns 401 without authentication', async () => {
    const res = await request(app)
      .post('/api/v1/distribution')
      .send({ trackId: 'tid', platforms: ['spotify'] })
    expect(res.status).toBe(401)
  })

  it('uses current date as releaseDate when not provided', async () => {
    const res = await request(app)
      .post('/api/v1/distribution')
      .set('Authorization', `Bearer ${token}`)
      .send({ trackId: new mongoose.Types.ObjectId().toString(), platforms: ['spotify'] })
    expect(res.status).toBe(201)
    expect(res.body.distribution.releaseDate).toBeTruthy()
  })

  it('sets explicit to false by default', async () => {
    const res = await request(app)
      .post('/api/v1/distribution')
      .set('Authorization', `Bearer ${token}`)
      .send({ trackId: new mongoose.Types.ObjectId().toString(), platforms: ['spotify'] })
    expect(res.body.distribution.explicit).toBe(false)
  })
})

// ─── GET /distribution ────────────────────────────────────────────────────────

describe('GET /api/v1/distribution', () => {
  it('returns empty distributions list', async () => {
    const res = await request(app)
      .get('/api/v1/distribution')
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(200)
    expect(res.body.distributions).toEqual([])
    expect(res.body.total).toBe(0)
  })

  it('returns 401 without authentication', async () => {
    const res = await request(app).get('/api/v1/distribution')
    expect(res.status).toBe(401)
  })
})
