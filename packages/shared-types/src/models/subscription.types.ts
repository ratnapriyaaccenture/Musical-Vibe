export type SubscriptionPlan = 'free' | 'creator' | 'pro' | 'label'
export type SubscriptionStatus = 'active' | 'past_due' | 'canceled' | 'trialing' | 'incomplete'

export interface PlanLimits {
  tracksPerMonth: number        // -1 = unlimited
  distributionSlots: number
  storageGB: number
  highQualityDownloads: boolean
  analyticsAccess: boolean
  priorityGeneration: boolean
}

export const PLAN_DETAILS: Record<SubscriptionPlan, { name: string; price: number; limits: PlanLimits }> = {
  free: {
    name: 'Free',
    price: 0,
    limits: {
      tracksPerMonth: 3,
      distributionSlots: 0,
      storageGB: 1,
      highQualityDownloads: false,
      analyticsAccess: false,
      priorityGeneration: false,
    },
  },
  creator: {
    name: 'Creator',
    price: 999,
    limits: {
      tracksPerMonth: 15,
      distributionSlots: 2,
      storageGB: 10,
      highQualityDownloads: false,
      analyticsAccess: true,
      priorityGeneration: false,
    },
  },
  pro: {
    name: 'Pro',
    price: 2999,
    limits: {
      tracksPerMonth: 60,
      distributionSlots: 10,
      storageGB: 50,
      highQualityDownloads: true,
      analyticsAccess: true,
      priorityGeneration: true,
    },
  },
  label: {
    name: 'Label',
    price: 9999,
    limits: {
      tracksPerMonth: -1,
      distributionSlots: -1,
      storageGB: 500,
      highQualityDownloads: true,
      analyticsAccess: true,
      priorityGeneration: true,
    },
  },
}

export interface Subscription {
  id: string
  userId: string
  plan: SubscriptionPlan
  status: SubscriptionStatus
  limits: PlanLimits
  usage: {
    tracksGeneratedThisMonth: number
    activeDistributions: number
    storageUsedBytes: number
    resetAt: string
  }
  currentPeriodEnd: string
  cancelAtPeriodEnd: boolean
  createdAt: string
}
