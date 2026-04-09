import request from 'supertest'
import express from 'express'
import mongoose from 'mongoose'
import { connectTestDB, disconnectTestDB, clearTestDB } from './setup'
import jwt from 'jsonwebtoken'
import trackRouter from '../routes/track.routes'
import { Track } from '../models/track.model'
import { User } from '../models/user.model'
import { errorMiddleware } from '../middleware/error.middleware'

let userId: string
let token: string

const app = express()
app.use(express.json())
app.use('/api/v1/tracks', trackRouter)
app.use(errorMiddleware)

function makeToken(id: string) {
  return jwt.sign({ userId: id, email: 'user@test.com' }, 'dev-secret', { expiresIn: '1h' })
}

beforeAll(async () => {
  await connectTestDB()
  const user = await User.create({ email: 'user@test.com', passwordHash: 'hash', displayName: 'User' })
  userId = user._id.toString()
  token = makeToken(userId)
})

afterAll(async () => {
  await disconnectTestDB()
})

afterEach(async () => {
  await clearTestDB()
})

async function createTrack(overrides = {}) {
  return Track.create({
    userId,
    artistName: 'Test Artist',
    status: 'ready',
    metadata: { genre: 'pop', mood: ['happy'], tempo: 'medium', tags: [] },
    ...overrides,
  })
}

// ─── GET /tracks ──────────────────────────────────────────────────────────────

describe('GET /api/v1/tracks', () => {
  it('returns empty list when user has no tracks', async () => {
    const res = await request(app).get('/api/v1/tracks').set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(200)
    expect(res.body.tracks).toEqual([])
    expect(res.body.total).toBe(0)
  })

  it('returns only tracks belonging to the authenticated user', async () => {
    await createTrack()
    const other = await User.create({ email: 'other@test.com', passwordHash: 'h', displayName: 'Other' })
    await Track.create({ userId: other._id, artistName: 'Other', status: 'ready', metadata: { genre: 'pop', mood: [], tempo: 'slow', tags: [] } })

    const res = await request(app).get('/api/v1/tracks').set('Authorization', `Bearer ${token}`)
    expect(res.body.tracks).toHaveLength(1)
    expect(res.body.total).toBe(1)
  })

  it('supports pagination with page and limit', async () => {
    await Promise.all(Array.from({ length: 5 }, (_, i) => createTrack({ title: `Track ${i}` })))
    const res = await request(app)
      .get('/api/v1/tracks?page=1&limit=3')
      .set('Authorization', `Bearer ${token}`)
    expect(res.body.tracks).toHaveLength(3)
    expect(res.body.total).toBe(5)
    expect(res.body.pages).toBe(2)
  })

  it('returns page 2 of paginated results', async () => {
    await Promise.all(Array.from({ length: 5 }, (_, i) => createTrack({ title: `Track ${i}` })))
    const res = await request(app)
      .get('/api/v1/tracks?page=2&limit=3')
      .set('Authorization', `Bearer ${token}`)
    expect(res.body.tracks).toHaveLength(2)
    expect(res.body.page).toBe(2)
  })

  it('returns 401 without token', async () => {
    const res = await request(app).get('/api/v1/tracks')
    expect(res.status).toBe(401)
  })
})

// ─── GET /tracks/:id ─────────────────────────────────────────────────────────

describe('GET /api/v1/tracks/:id', () => {
  it('returns a specific track by id', async () => {
    const track = await createTrack({ title: 'My Track' })
    const res = await request(app)
      .get(`/api/v1/tracks/${track._id}`)
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(200)
    expect(res.body.track.id).toBe(track._id.toString())
    expect(res.body.track.title).toBe('My Track')
  })

  it('returns 404 for non-existent track', async () => {
    const fakeId = new mongoose.Types.ObjectId()
    const res = await request(app)
      .get(`/api/v1/tracks/${fakeId}`)
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(404)
  })

  it('returns 404 when accessing another user\'s track', async () => {
    const other = await User.create({ email: 'o2@test.com', passwordHash: 'h', displayName: 'O' })
    const track = await Track.create({ userId: other._id, artistName: 'O', status: 'ready', metadata: { genre: 'pop', mood: [], tempo: 'slow', tags: [] } })
    const res = await request(app)
      .get(`/api/v1/tracks/${track._id}`)
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(404)
  })
})

// ─── PATCH /tracks/:id ───────────────────────────────────────────────────────

describe('PATCH /api/v1/tracks/:id', () => {
  it('updates track title', async () => {
    const track = await createTrack({ title: 'Old Title' })
    const res = await request(app)
      .patch(`/api/v1/tracks/${track._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'New Title' })
    expect(res.status).toBe(200)
    expect(res.body.track.title).toBe('New Title')
  })

  it('returns 404 for non-existent track on update', async () => {
    const fakeId = new mongoose.Types.ObjectId()
    const res = await request(app)
      .patch(`/api/v1/tracks/${fakeId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Updated' })
    expect(res.status).toBe(404)
  })
})

// ─── DELETE /tracks/:id ──────────────────────────────────────────────────────

describe('DELETE /api/v1/tracks/:id', () => {
  it('deletes an existing track', async () => {
    const track = await createTrack()
    const res = await request(app)
      .delete(`/api/v1/tracks/${track._id}`)
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(200)
    expect(res.body.message).toMatch(/deleted/i)
    const found = await Track.findById(track._id)
    expect(found).toBeNull()
  })

  it('returns 404 when deleting non-existent track', async () => {
    const fakeId = new mongoose.Types.ObjectId()
    const res = await request(app)
      .delete(`/api/v1/tracks/${fakeId}`)
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(404)
  })
})

// ─── GET /tracks/:id/download ────────────────────────────────────────────────

describe('GET /api/v1/tracks/:id/download', () => {
  it('returns download URL for a ready track', async () => {
    const track = await createTrack({ status: 'ready' })
    const res = await request(app)
      .get(`/api/v1/tracks/${track._id}/download`)
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('url')
  })

  it('returns 400 when track is not ready', async () => {
    const track = await createTrack({ status: 'generating' })
    const res = await request(app)
      .get(`/api/v1/tracks/${track._id}/download`)
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(/not ready/i)
  })

  it('returns 404 for non-existent track download', async () => {
    const fakeId = new mongoose.Types.ObjectId()
    const res = await request(app)
      .get(`/api/v1/tracks/${fakeId}/download`)
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(404)
  })
})
