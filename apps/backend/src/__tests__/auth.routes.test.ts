import request from 'supertest'
import express from 'express'
import mongoose from 'mongoose'
import { connectTestDB, disconnectTestDB, clearTestDB } from './setup'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import authRouter from '../routes/auth.routes'
import { User } from '../models/user.model'
import { errorMiddleware } from '../middleware/error.middleware'

const app = express()
app.use(express.json())
app.use('/api/v1/auth', authRouter)
app.use(errorMiddleware)

beforeAll(async () => {
  await connectTestDB()
})

afterAll(async () => {
  await disconnectTestDB()
})

afterEach(async () => {
  await clearTestDB()
})

// ─── Register ────────────────────────────────────────────────────────────────

describe('POST /api/v1/auth/register', () => {
  it('registers a new user and returns token + user', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      email: 'test@example.com',
      password: 'Password123',
      displayName: 'Test User',
    })
    expect(res.status).toBe(201)
    expect(res.body).toHaveProperty('accessToken')
    expect(res.body.user.email).toBe('test@example.com')
    expect(res.body.user.displayName).toBe('Test User')
    expect(res.body.user.role).toBe('user')
    expect(res.body.user).not.toHaveProperty('passwordHash')
  })

  it('stores password as bcrypt hash, not plain text', async () => {
    await request(app).post('/api/v1/auth/register').send({
      email: 'test@example.com',
      password: 'Password123',
      displayName: 'Test User',
    })
    const user = await User.findOne({ email: 'test@example.com' })
    expect(user!.passwordHash).not.toBe('Password123')
    const valid = await bcrypt.compare('Password123', user!.passwordHash)
    expect(valid).toBe(true)
  })

  it('returns 400 when email is missing', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      password: 'Password123',
      displayName: 'Test User',
    })
    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(/required/i)
  })

  it('returns 400 when password is missing', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      email: 'test@example.com',
      displayName: 'Test User',
    })
    expect(res.status).toBe(400)
  })

  it('returns 400 when displayName is missing', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      email: 'test@example.com',
      password: 'Password123',
    })
    expect(res.status).toBe(400)
  })

  it('returns 400 when password is shorter than 8 characters', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      email: 'test@example.com',
      password: 'short',
      displayName: 'Test User',
    })
    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(/8 characters/i)
  })

  it('returns 409 when email is already registered', async () => {
    await request(app).post('/api/v1/auth/register').send({
      email: 'test@example.com',
      password: 'Password123',
      displayName: 'Test User',
    })
    const res = await request(app).post('/api/v1/auth/register').send({
      email: 'test@example.com',
      password: 'Password456',
      displayName: 'Another User',
    })
    expect(res.status).toBe(409)
    expect(res.body.message).toMatch(/already registered/i)
  })

  it('lowercases email on registration', async () => {
    await request(app).post('/api/v1/auth/register').send({
      email: 'Test@EXAMPLE.COM',
      password: 'Password123',
      displayName: 'Test User',
    })
    const user = await User.findOne({ email: 'test@example.com' })
    expect(user).not.toBeNull()
  })

  it('returns a valid JWT access token', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      email: 'test@example.com',
      password: 'Password123',
      displayName: 'Test User',
    })
    const decoded = jwt.verify(res.body.accessToken, 'dev-secret') as any
    expect(decoded).toHaveProperty('userId')
    expect(decoded).toHaveProperty('email', 'test@example.com')
  })
})

// ─── Login ───────────────────────────────────────────────────────────────────

describe('POST /api/v1/auth/login', () => {
  beforeEach(async () => {
    await request(app).post('/api/v1/auth/register').send({
      email: 'user@example.com',
      password: 'Password123',
      displayName: 'Test User',
    })
  })

  it('logs in with correct credentials', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'user@example.com',
      password: 'Password123',
    })
    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('accessToken')
    expect(res.body.user.email).toBe('user@example.com')
  })

  it('returns 401 for wrong password', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'user@example.com',
      password: 'WrongPassword',
    })
    expect(res.status).toBe(401)
    expect(res.body.message).toMatch(/invalid email or password/i)
  })

  it('returns 401 for non-existent email', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'nobody@example.com',
      password: 'Password123',
    })
    expect(res.status).toBe(401)
  })

  it('returns 400 when email is missing', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      password: 'Password123',
    })
    expect(res.status).toBe(400)
  })

  it('returns 400 when password is missing', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'user@example.com',
    })
    expect(res.status).toBe(400)
  })

  it('is case-insensitive for email on login', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'USER@EXAMPLE.COM',
      password: 'Password123',
    })
    expect(res.status).toBe(200)
  })
})

// ─── GET /me ─────────────────────────────────────────────────────────────────

describe('GET /api/v1/auth/me', () => {
  let token: string

  beforeEach(async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      email: 'me@example.com',
      password: 'Password123',
      displayName: 'Me User',
    })
    token = res.body.accessToken
  })

  it('returns current user with valid token', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(200)
    expect(res.body.user.email).toBe('me@example.com')
    expect(res.body.user).not.toHaveProperty('passwordHash')
  })

  it('returns 401 with no token', async () => {
    const res = await request(app).get('/api/v1/auth/me')
    expect(res.status).toBe(401)
  })

  it('returns 401 with invalid token', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer invalid.token.here')
    expect(res.status).toBe(401)
  })
})

// ─── Logout ───────────────────────────────────────────────────────────────────

describe('POST /api/v1/auth/logout', () => {
  it('returns success message', async () => {
    const res = await request(app).post('/api/v1/auth/logout')
    expect(res.status).toBe(200)
    expect(res.body.message).toMatch(/logged out/i)
  })
})
