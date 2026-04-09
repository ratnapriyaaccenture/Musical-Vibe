import { Router } from 'express'
import { authMiddleware, type AuthRequest } from '../middleware/auth.middleware'
import { asyncHandler, AppError } from '../middleware/error.middleware'

const router = Router()
router.use(authMiddleware)

// POST /api/v1/distribution
router.post('/', asyncHandler(async (req: AuthRequest, res) => {
  const { trackId, platforms, releaseDate, label, explicit } = req.body
  if (!trackId || !platforms?.length) {
    throw new AppError('trackId and platforms required', 400)
  }

  // In production:
  // 1. Check subscription distribution slots
  // 2. Create Stripe payment intent for distribution fee
  // 3. Add to distribution queue (BullMQ)
  // 4. Call DistroKid/TuneCore API

  const distribution = {
    id: `dist_${Date.now()}`,
    trackId,
    userId: req.userId,
    platforms: platforms.map((p: string) => ({
      platform: p,
      status: 'pending',
      submittedAt: new Date().toISOString(),
    })),
    releaseDate: releaseDate ?? new Date().toISOString(),
    label: label ?? '',
    explicit: explicit ?? false,
    totalEarnings: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }

  res.status(201).json({ distribution })
}))

// GET /api/v1/distribution
router.get('/', asyncHandler(async (req: AuthRequest, res) => {
  // In production: query Distribution collection
  res.json({ distributions: [], total: 0 })
}))

export default router
