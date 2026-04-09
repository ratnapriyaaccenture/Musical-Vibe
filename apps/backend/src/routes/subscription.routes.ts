import { Router } from 'express'
import Stripe from 'stripe'
import { authMiddleware, type AuthRequest } from '../middleware/auth.middleware'
import { asyncHandler, AppError } from '../middleware/error.middleware'
import { PLAN_DETAILS } from '@musical-vibe/shared-types'
import type { SubscriptionPlan } from '@musical-vibe/shared-types'

const router = Router()

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? 'sk_test_placeholder', {
  apiVersion: '2024-06-20',
})

const PRICE_IDS: Record<Exclude<SubscriptionPlan, 'free'>, string | undefined> = {
  creator: process.env.STRIPE_PRICE_CREATOR,
  pro:     process.env.STRIPE_PRICE_PRO,
  label:   process.env.STRIPE_PRICE_LABEL,
}

// GET /api/v1/subscriptions/plans (public)
router.get('/plans', (_req, res) => {
  res.json({
    plans: Object.entries(PLAN_DETAILS).map(([id, detail]) => ({
      id,
      name: detail.name,
      price: detail.price,
      limits: detail.limits,
    })),
  })
})

router.use(authMiddleware)

// GET /api/v1/subscriptions/me
router.get('/me', asyncHandler(async (req: AuthRequest, res) => {
  // In production: fetch from Subscription collection
  // For now return free plan
  res.json({
    subscription: {
      id: 'sub_free',
      plan: 'free',
      status: 'active',
      limits: PLAN_DETAILS.free.limits,
      usage: { tracksGeneratedThisMonth: 0, activeDistributions: 0, storageUsedBytes: 0 },
    },
  })
}))

// POST /api/v1/subscriptions/checkout
router.post('/checkout', asyncHandler(async (req: AuthRequest, res) => {
  const { plan } = req.body as { plan: SubscriptionPlan }
  if (plan === 'free') throw new AppError('Cannot checkout free plan', 400)

  const priceId = PRICE_IDS[plan as Exclude<SubscriptionPlan, 'free'>]
  if (!priceId) throw new AppError(`Stripe price not configured for plan: ${plan}. Set STRIPE_PRICE_${plan.toUpperCase()} env var.`, 500)

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${process.env.FRONTEND_URL}/dashboard?upgraded=true`,
    cancel_url: `${process.env.FRONTEND_URL}/plans`,
    client_reference_id: req.userId,
    metadata: { userId: req.userId!, plan },
  })

  res.json({ url: session.url })
}))

// POST /api/v1/subscriptions/portal
router.post('/portal', asyncHandler(async (req: AuthRequest, res) => {
  // In production: get stripeCustomerId from User model
  const customerId = 'cus_placeholder'
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${process.env.FRONTEND_URL}/dashboard`,
  })
  res.json({ url: session.url })
}))

export default router
