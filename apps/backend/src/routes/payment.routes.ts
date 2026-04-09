import { Router } from 'express'
import Stripe from 'stripe'
import { authMiddleware, type AuthRequest } from '../middleware/auth.middleware'
import { asyncHandler, AppError } from '../middleware/error.middleware'

const router = Router()
router.use(authMiddleware)

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? 'sk_test_placeholder', {
  apiVersion: '2024-06-20',
})

// POST /api/v1/payments/distribution-checkout
// Per-track distribution payment ($1.99/platform)
router.post('/distribution-checkout', asyncHandler(async (req: AuthRequest, res) => {
  const { trackId, platforms } = req.body as { trackId: string; platforms: string[] }
  if (!trackId || !platforms?.length) {
    throw new AppError('trackId and platforms required', 400)
  }

  const PRICE_PER_PLATFORM_CENTS = 199
  const amount = platforms.length * PRICE_PER_PLATFORM_CENTS

  const paymentIntent = await stripe.paymentIntents.create({
    amount,
    currency: 'usd',
    metadata: { userId: req.userId!, trackId, platforms: JSON.stringify(platforms) },
    automatic_payment_methods: { enabled: true },
  })

  res.json({ clientSecret: paymentIntent.client_secret })
}))

// GET /api/v1/payments/history
router.get('/history', asyncHandler(async (req: AuthRequest, res) => {
  // In production: query Payment collection for this user
  res.json({ payments: [], total: 0 })
}))

export default router
