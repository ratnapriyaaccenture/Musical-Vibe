import { Router, Request, Response } from 'express'
import Stripe from 'stripe'

const router = Router()

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? 'sk_test_placeholder', {
  apiVersion: '2024-06-20',
})

// POST /api/v1/webhooks/stripe
// Note: raw body middleware is applied in app.ts before this route
router.post('/stripe', async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'] as string
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  let event: Stripe.Event
  try {
    event = webhookSecret
      ? stripe.webhooks.constructEvent(req.body, sig, webhookSecret)
      : JSON.parse(req.body.toString()) as Stripe.Event
  } catch (err: any) {
    console.error('[stripe-webhook] Signature verification failed:', err.message)
    return res.status(400).json({ error: 'Webhook signature verification failed' })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        console.log('[stripe] Checkout completed:', session.id, 'user:', session.client_reference_id)
        // In production: activate subscription in DB
        // await subscriptionService.activate(session.client_reference_id!, session.metadata!.plan)
        break
      }
      case 'customer.subscription.updated': {
        const sub = event.data.object as Stripe.Subscription
        console.log('[stripe] Subscription updated:', sub.id, 'status:', sub.status)
        break
      }
      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription
        console.log('[stripe] Subscription cancelled:', sub.id)
        // In production: downgrade user to free plan
        break
      }
      case 'payment_intent.succeeded': {
        const pi = event.data.object as Stripe.PaymentIntent
        if (pi.metadata?.trackId) {
          console.log('[stripe] Distribution payment succeeded for track:', pi.metadata.trackId)
          // In production: trigger distribution job
        }
        break
      }
    }
    res.json({ received: true })
  } catch (err) {
    console.error('[stripe-webhook] Handler error:', err)
    res.status(500).json({ error: 'Webhook handler failed' })
  }
})

export default router
