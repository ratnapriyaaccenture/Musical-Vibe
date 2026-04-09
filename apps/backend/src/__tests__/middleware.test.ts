import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware'
import { errorMiddleware, AppError, asyncHandler } from '../middleware/error.middleware'

// ─── Auth Middleware ──────────────────────────────────────────────────────────

describe('authMiddleware', () => {
  const mockRes = () => {
    const res: Partial<Response> = {}
    res.status = jest.fn().mockReturnValue(res)
    res.json = jest.fn().mockReturnValue(res)
    return res as Response
  }
  const next: NextFunction = jest.fn()

  beforeEach(() => jest.clearAllMocks())

  it('calls next() with valid Bearer token', () => {
    const token = jwt.sign({ userId: 'user123', email: 'a@b.com' }, 'dev-secret')
    const req = { headers: { authorization: `Bearer ${token}` } } as AuthRequest
    authMiddleware(req, mockRes(), next)
    expect(next).toHaveBeenCalledTimes(1)
    expect(req.userId).toBe('user123')
    expect(req.userEmail).toBe('a@b.com')
  })

  it('returns 401 when no Authorization header is present', () => {
    const req = { headers: {} } as AuthRequest
    const res = mockRes()
    authMiddleware(req, res, next)
    expect(res.status).toHaveBeenCalledWith(401)
    expect(next).not.toHaveBeenCalled()
  })

  it('returns 401 when token does not start with Bearer', () => {
    const req = { headers: { authorization: 'Basic sometoken' } } as AuthRequest
    const res = mockRes()
    authMiddleware(req, res, next)
    expect(res.status).toHaveBeenCalledWith(401)
  })

  it('returns 401 when token is expired', () => {
    const token = jwt.sign({ userId: 'u1', email: 'a@b.com' }, 'dev-secret', { expiresIn: '-1s' })
    const req = { headers: { authorization: `Bearer ${token}` } } as AuthRequest
    const res = mockRes()
    authMiddleware(req, res, next)
    expect(res.status).toHaveBeenCalledWith(401)
    expect(next).not.toHaveBeenCalled()
  })

  it('returns 401 when token has wrong secret', () => {
    const token = jwt.sign({ userId: 'u1', email: 'a@b.com' }, 'wrong-secret')
    const req = { headers: { authorization: `Bearer ${token}` } } as AuthRequest
    const res = mockRes()
    authMiddleware(req, res, next)
    expect(res.status).toHaveBeenCalledWith(401)
  })

  it('returns 401 for a completely invalid token string', () => {
    const req = { headers: { authorization: 'Bearer not.a.token' } } as AuthRequest
    const res = mockRes()
    authMiddleware(req, res, next)
    expect(res.status).toHaveBeenCalledWith(401)
  })
})

// ─── AppError ────────────────────────────────────────────────────────────────

describe('AppError', () => {
  it('creates an error with message and statusCode', () => {
    const err = new AppError('Not found', 404)
    expect(err.message).toBe('Not found')
    expect(err.statusCode).toBe(404)
    expect(err).toBeInstanceOf(Error)
  })

  it('defaults to statusCode 500 if not provided', () => {
    const err = new AppError('Server error')
    expect(err.statusCode).toBe(500)
  })
})

// ─── asyncHandler ────────────────────────────────────────────────────────────

describe('asyncHandler', () => {
  const next = jest.fn()

  beforeEach(() => jest.clearAllMocks())

  it('calls next with error when async function throws', async () => {
    const error = new Error('async boom')
    const handler = asyncHandler(async () => { throw error })
    await handler({} as Request, {} as Response, next)
    expect(next).toHaveBeenCalledWith(error)
  })

  it('does not call next when async function resolves', async () => {
    const handler = asyncHandler(async (_req, res: any) => { res.json({ ok: true }) })
    const res = { json: jest.fn() }
    await handler({} as Request, res as any, next)
    expect(next).not.toHaveBeenCalled()
  })
})

// ─── errorMiddleware ─────────────────────────────────────────────────────────

describe('errorMiddleware', () => {
  const mockRes = () => {
    const res: Partial<Response> = {}
    res.status = jest.fn().mockReturnValue(res)
    res.json = jest.fn().mockReturnValue(res)
    return res as Response
  }
  const next = jest.fn()

  it('returns correct statusCode for AppError', () => {
    const err = new AppError('Forbidden', 403)
    const res = mockRes()
    errorMiddleware(err, {} as Request, res, next)
    expect(res.status).toHaveBeenCalledWith(403)
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: 'Forbidden' }))
  })

  it('returns 500 for generic Error', () => {
    const err = new Error('Unknown')
    const res = mockRes()
    errorMiddleware(err, {} as Request, res, next)
    expect(res.status).toHaveBeenCalledWith(500)
  })

  it('returns 400 for Mongoose ValidationError', () => {
    const err: any = new Error('Validation failed')
    err.name = 'ValidationError'
    const res = mockRes()
    errorMiddleware(err, {} as Request, res, next)
    expect(res.status).toHaveBeenCalledWith(400)
  })

  it('returns 500 for Mongoose CastError (not handled by default)', () => {
    const err: any = new Error('Cast error')
    err.name = 'CastError'
    const res = mockRes()
    errorMiddleware(err, {} as Request, res, next)
    expect(res.status).toHaveBeenCalledWith(500)
  })
})
