import request from 'supertest'
import express from 'express'
import mongoose from 'mongoose'
import { connectTestDB, disconnectTestDB, clearTestDB } from './setup'
import jwt from 'jsonwebtoken'
import generationRouter from '../routes/generation.routes'
import { Track } from '../models/track.model'
import { GenerationJob } from '../models/generation-job.model'
import { User } from '../models/user.model'
import { errorMiddleware } from '../middleware/error.middleware'

let userId: string
let token: string

const app = express()
app.use(express.json())
app.use('/api/v1/generation', generationRouter)
app.use(errorMiddleware)

function makeToken(id: string) {
  return jwt.sign({ userId: id, email: 'gen@test.com' }, 'dev-secret', { expiresIn: '1h' })
}

beforeAll(async () => {
  await connectTestDB()
  const user = await User.create({ email: 'gen@test.com', passwordHash: 'hash', displayName: 'Gen User' })
  userId = user._id.toString()
  token = makeToken(userId)
})

afterAll(async () => {
  await disconnectTestDB()
})

afterEach(async () => {
  await Track.deleteMany({})
  await GenerationJob.deleteMany({})
})

// ─── POST /upload ─────────────────────────────────────────────────────────────

describe('POST /api/v1/generation/upload', () => {
  it('uploads audio and returns trackId', async () => {
    const res = await request(app)
      .post('/api/v1/generation/upload')
      .set('Authorization', `Bearer ${token}`)
      .attach('audio', Buffer.from('fake-audio-data'), { filename: 'test.webm', contentType: 'audio/webm' })
    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('trackId')
  })

  it('creates a track with queued status on upload', async () => {
    const res = await request(app)
      .post('/api/v1/generation/upload')
      .set('Authorization', `Bearer ${token}`)
      .attach('audio', Buffer.from('fake-audio'), { filename: 'test.webm', contentType: 'audio/webm' })
    const track = await Track.findById(res.body.trackId)
    expect(track).not.toBeNull()
    expect(track!.status).toBe('queued')
    expect(track!.userId.toString()).toBe(userId)
  })

  it('returns 400 when no audio file is provided', async () => {
    const res = await request(app)
      .post('/api/v1/generation/upload')
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(/audio file required/i)
  })

  it('returns 401 without authentication', async () => {
    const res = await request(app)
      .post('/api/v1/generation/upload')
      .attach('audio', Buffer.from('data'), { filename: 'test.webm', contentType: 'audio/webm' })
    expect(res.status).toBe(401)
  })
})

// ─── POST /generate ──────────────────────────────────────────────────────────

describe('POST /api/v1/generation/generate', () => {
  let trackId: string

  beforeEach(async () => {
    const track = await Track.create({
      userId, artistName: 'Gen User', status: 'queued',
      metadata: { genre: 'pop', mood: [], tempo: 'medium', tags: [] },
    })
    trackId = track._id.toString()
  })

  const validParams = {
    genre: 'pop', mood: ['happy'], tempo: 'fast',
    style: 'upbeat', energy: 80,
  }

  it('starts generation and returns jobId', async () => {
    const res = await request(app)
      .post('/api/v1/generation/generate')
      .set('Authorization', `Bearer ${token}`)
      .send({ trackId, params: validParams })
    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('jobId')
  })

  it('creates a GenerationJob with queued status', async () => {
    const res = await request(app)
      .post('/api/v1/generation/generate')
      .set('Authorization', `Bearer ${token}`)
      .send({ trackId, params: validParams })
    const job = await GenerationJob.findById(res.body.jobId)
    expect(job).not.toBeNull()
    expect(job!.status).toBe('queued')
    expect(job!.userId.toString()).toBe(userId)
  })

  it('updates track status to generating', async () => {
    await request(app)
      .post('/api/v1/generation/generate')
      .set('Authorization', `Bearer ${token}`)
      .send({ trackId, params: validParams })
    const track = await Track.findById(trackId)
    expect(track!.status).toBe('generating')
  })

  it('returns 400 when trackId is missing', async () => {
    const res = await request(app)
      .post('/api/v1/generation/generate')
      .set('Authorization', `Bearer ${token}`)
      .send({ params: validParams })
    expect(res.status).toBe(400)
  })

  it('returns 400 when params is missing', async () => {
    const res = await request(app)
      .post('/api/v1/generation/generate')
      .set('Authorization', `Bearer ${token}`)
      .send({ trackId })
    expect(res.status).toBe(400)
  })

  it('returns 404 for non-existent track', async () => {
    const fakeId = new mongoose.Types.ObjectId()
    const res = await request(app)
      .post('/api/v1/generation/generate')
      .set('Authorization', `Bearer ${token}`)
      .send({ trackId: fakeId.toString(), params: validParams })
    expect(res.status).toBe(404)
  })

  it('returns 404 for another user\'s track', async () => {
    const other = await User.create({ email: 'o@test.com', passwordHash: 'h', displayName: 'O' })
    const track = await Track.create({ userId: other._id, artistName: 'O', status: 'queued', metadata: { genre: 'pop', mood: [], tempo: 'slow', tags: [] } })
    const res = await request(app)
      .post('/api/v1/generation/generate')
      .set('Authorization', `Bearer ${token}`)
      .send({ trackId: track._id.toString(), params: validParams })
    expect(res.status).toBe(404)
  })
})

// ─── GET /jobs/:jobId ────────────────────────────────────────────────────────

describe('GET /api/v1/generation/jobs/:jobId', () => {
  it('returns job status for valid jobId', async () => {
    const track = await Track.create({ userId, artistName: 'A', status: 'generating', metadata: { genre: 'pop', mood: [], tempo: 'slow', tags: [] } })
    const job = await GenerationJob.create({
      userId, trackId: track._id, status: 'processing', progress: 45,
      params: { genre: 'pop' },
    })
    const res = await request(app)
      .get(`/api/v1/generation/jobs/${job._id}`)
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(200)
    expect(res.body.job.status).toBe('processing')
    expect(res.body.job.progress).toBe(45)
  })

  it('returns 404 for non-existent job', async () => {
    const fakeId = new mongoose.Types.ObjectId()
    const res = await request(app)
      .get(`/api/v1/generation/jobs/${fakeId}`)
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(404)
  })

  it('returns 404 for another user\'s job', async () => {
    const other = await User.create({ email: 'oth@test.com', passwordHash: 'h', displayName: 'O' })
    const track = await Track.create({ userId: other._id, artistName: 'A', status: 'generating', metadata: { genre: 'pop', mood: [], tempo: 'slow', tags: [] } })
    const job = await GenerationJob.create({ userId: other._id, trackId: track._id, status: 'queued', progress: 0, params: {} })
    const res = await request(app)
      .get(`/api/v1/generation/jobs/${job._id}`)
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(404)
  })
})

// ─── POST /jobs/:jobId/cancel ────────────────────────────────────────────────

describe('POST /api/v1/generation/jobs/:jobId/cancel', () => {
  it('cancels a job', async () => {
    const track = await Track.create({ userId, artistName: 'A', status: 'generating', metadata: { genre: 'pop', mood: [], tempo: 'slow', tags: [] } })
    const job = await GenerationJob.create({ userId, trackId: track._id, status: 'processing', progress: 30, params: {} })
    const res = await request(app)
      .post(`/api/v1/generation/jobs/${job._id}/cancel`)
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(200)
    expect(res.body.message).toMatch(/cancelled/i)
    const updated = await GenerationJob.findById(job._id)
    expect(updated!.status).toBe('failed')
    expect(updated!.errorMessage).toMatch(/cancelled by user/i)
  })
})
