import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { User } from '../models/user.model'
import { asyncHandler, AppError } from '../middleware/error.middleware'
import { authMiddleware, type AuthRequest } from '../middleware/auth.middleware'

const router = Router()

const signToken = (userId: string, email: string) =>
  jwt.sign({ userId, email }, process.env.JWT_SECRET ?? 'dev-secret', {
    expiresIn: '24h',
  })

// POST /api/v1/auth/register
router.post('/register', asyncHandler(async (req, res) => {
  const { email, password, displayName } = req.body
  if (!email || !password || !displayName) {
    throw new AppError('email, password, displayName are required', 400)
  }
  if (password.length < 8) throw new AppError('Password must be at least 8 characters', 400)

  const existing = await User.findOne({ email: email.toLowerCase() })
  if (existing) throw new AppError('Email already registered', 409)

  const passwordHash = await bcrypt.hash(password, 12)
  const user = await User.create({ email, passwordHash, displayName })
  const accessToken = signToken(user._id.toString(), user.email)

  res.status(201).json({
    accessToken,
    user: {
      id: user._id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
      stats: user.stats,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
  })
}))

// POST /api/v1/auth/login
router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) throw new AppError('email and password required', 400)

  const user = await User.findOne({ email: email.toLowerCase() })
  if (!user) throw new AppError('Invalid email or password', 401)

  const valid = await bcrypt.compare(password, user.passwordHash)
  if (!valid) throw new AppError('Invalid email or password', 401)

  const accessToken = signToken(user._id.toString(), user.email)
  res.json({
    accessToken,
    user: {
      id: user._id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
      stats: user.stats,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
  })
}))

// GET /api/v1/auth/me
router.get('/me', authMiddleware, asyncHandler(async (req: AuthRequest, res) => {
  const user = await User.findById(req.userId).select('-passwordHash')
  if (!user) throw new AppError('User not found', 404)
  res.json({ user: { id: user._id, ...user.toObject(), passwordHash: undefined } })
}))

// POST /api/v1/auth/logout
router.post('/logout', (_req, res) => {
  res.json({ message: 'Logged out successfully' })
})

export default router
