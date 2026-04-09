import api from './api'
import type { SubscriptionPlan } from '@musical-vibe/shared-types'

export const paymentService = {
  async createCheckoutSession(plan: SubscriptionPlan): Promise<{ url: string }> {
    const res = await api.post('/api/v1/subscriptions/checkout', { plan })
    return res.data
  },

  async createPortalSession(): Promise<{ url: string }> {
    const res = await api.post('/api/v1/subscriptions/portal')
    return res.data
  },

  async getSubscription() {
    const res = await api.get('/api/v1/subscriptions/me')
    return res.data.subscription
  },

  async getPlans() {
    const res = await api.get('/api/v1/subscriptions/plans')
    return res.data.plans
  },

  async createDistributionPayment(trackId: string, platforms: string[]): Promise<{ clientSecret: string }> {
    const res = await api.post('/api/v1/payments/distribution-checkout', { trackId, platforms })
    return res.data
  },
}
