import { Router } from 'express'
import authRoutes from './auth.routes'
import trackRoutes from './track.routes'
import generationRoutes from './generation.routes'
import subscriptionRoutes from './subscription.routes'
import distributionRoutes from './distribution.routes'
import paymentRoutes from './payment.routes'
import webhookRoutes from './webhook.routes'

export const router = Router()

router.use('/auth',          authRoutes)
router.use('/tracks',        trackRoutes)
router.use('/generation',    generationRoutes)
router.use('/subscriptions', subscriptionRoutes)
router.use('/distribution',  distributionRoutes)
router.use('/payments',      paymentRoutes)
router.use('/webhooks',      webhookRoutes)
