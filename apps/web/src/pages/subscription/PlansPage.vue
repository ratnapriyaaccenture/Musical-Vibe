<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import { paymentService } from '@/services/payment.service'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import MvButton from '@/components/ui/MvButton.vue'
import MvCard from '@/components/ui/MvCard.vue'
import type { SubscriptionPlan } from '@musical-vibe/shared-types'

const router = useRouter()
const auth = useAuthStore()
const loading = ref<SubscriptionPlan | null>(null)
const annual = ref(false)

const plans = [
  {
    id: 'free' as SubscriptionPlan,
    name: 'Free',
    monthly: 0,
    annual: 0,
    color: 'border-white/10',
    features: [
      { text: '3 tracks/month', ok: true },
      { text: 'MP3 downloads', ok: true },
      { text: 'Basic analytics', ok: true },
      { text: 'Distribution', ok: false },
      { text: 'FLAC downloads', ok: false },
      { text: 'Priority generation', ok: false },
    ],
  },
  {
    id: 'creator' as SubscriptionPlan,
    name: 'Creator',
    monthly: 9.99,
    annual: 7.99,
    color: 'border-mv-purple/40',
    features: [
      { text: '15 tracks/month', ok: true },
      { text: 'MP3 downloads', ok: true },
      { text: 'Standard analytics', ok: true },
      { text: '2 distribution slots', ok: true },
      { text: 'FLAC downloads', ok: false },
      { text: 'Priority generation', ok: false },
    ],
  },
  {
    id: 'pro' as SubscriptionPlan,
    name: 'Pro',
    monthly: 29.99,
    annual: 23.99,
    popular: true,
    color: 'border-mv-gold/40',
    features: [
      { text: '60 tracks/month', ok: true },
      { text: 'MP3 + FLAC + WAV', ok: true },
      { text: 'Advanced analytics', ok: true },
      { text: '10 distribution slots', ok: true },
      { text: 'Priority generation', ok: true },
      { text: 'API access', ok: false },
    ],
  },
  {
    id: 'label' as SubscriptionPlan,
    name: 'Label',
    monthly: 99.99,
    annual: 79.99,
    color: 'border-mv-cyan/30',
    features: [
      { text: 'Unlimited tracks', ok: true },
      { text: 'All formats', ok: true },
      { text: 'Full analytics + API', ok: true },
      { text: 'Unlimited distribution', ok: true },
      { text: 'Priority generation', ok: true },
      { text: 'Dedicated support', ok: true },
    ],
  },
]

async function subscribe(planId: SubscriptionPlan) {
  if (planId === 'free') {
    router.push('/register')
    return
  }
  if (!auth.isAuthenticated) {
    router.push({ name: 'login', query: { redirect: '/plans' } })
    return
  }
  loading.value = planId
  try {
    const { url } = await paymentService.createCheckoutSession(planId)
    window.location.href = url
  } finally {
    loading.value = null
  }
}
</script>

<template>
  <div class="min-h-screen bg-mv-deep">
    <AppHeader />

    <div class="section-container pt-28 pb-24">
      <!-- Hero -->
      <div class="text-center mb-16">
        <h1 class="font-display font-bold text-5xl text-white mb-4">
          Choose Your <span class="text-gold-gradient">Plan</span>
        </h1>
        <p class="text-mv-text-muted text-lg max-w-xl mx-auto mb-8">
          Start free. Upgrade when you're ready to distribute your music to the world.
        </p>

        <!-- Annual toggle -->
        <div class="inline-flex items-center gap-3 bg-mv-surface/60 rounded-2xl p-1 border border-white/10">
          <button
            class="px-5 py-2 rounded-xl text-sm font-medium transition-all"
            :class="!annual ? 'bg-mv-gold text-mv-deep' : 'text-mv-text-muted hover:text-white'"
            @click="annual = false"
          >
            Monthly
          </button>
          <button
            class="px-5 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2"
            :class="annual ? 'bg-mv-gold text-mv-deep' : 'text-mv-text-muted hover:text-white'"
            @click="annual = true"
          >
            Annual
            <span class="text-xs px-2 py-0.5 rounded-full" :class="annual ? 'bg-mv-deep/30' : 'bg-green-500/20 text-green-400'">Save 20%</span>
          </button>
        </div>
      </div>

      <!-- Plans grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 items-start">
        <div
          v-for="plan in plans"
          :key="plan.id"
          class="relative flex flex-col rounded-2xl border transition-all duration-300"
          :class="[
            plan.popular
              ? 'ring-2 ring-mv-gold/50 shadow-gold scale-105 bg-mv-elevated'
              : 'glass-card',
            plan.color,
          ]"
          style="padding: 1.75rem;"
        >
          <div v-if="plan.popular"
            class="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-mv-gold text-mv-deep text-xs font-bold whitespace-nowrap"
          >
            ✦ Most Popular
          </div>

          <h3 class="text-xl font-display font-bold text-white mb-2">{{ plan.name }}</h3>

          <div class="flex items-baseline gap-1 mb-6">
            <span class="text-4xl font-orbitron font-bold" :class="plan.popular ? 'text-mv-gold' : 'text-white'">
              {{ plan.id === 'free' ? '$0' : `$${annual ? plan.annual : plan.monthly}` }}
            </span>
            <span class="text-mv-text-muted text-sm">{{ plan.id === 'free' ? '/ forever' : '/ mo' }}</span>
          </div>

          <ul class="space-y-3 flex-1 mb-8">
            <li
              v-for="feat in plan.features"
              :key="feat.text"
              class="flex items-center gap-2 text-sm"
              :class="feat.ok ? 'text-mv-text-muted' : 'text-mv-text-muted/40 line-through'"
            >
              <span :class="feat.ok ? 'text-mv-gold' : 'text-white/20'" class="text-xs flex-shrink-0">{{ feat.ok ? '✓' : '✕' }}</span>
              {{ feat.text }}
            </li>
          </ul>

          <MvButton
            :variant="plan.popular ? 'gold' : plan.id === 'free' ? 'ghost' : 'purple'"
            class="w-full"
            :loading="loading === plan.id"
            @click="subscribe(plan.id)"
          >
            {{ plan.id === 'free' ? 'Start Free' : `Get ${plan.name}` }}
          </MvButton>
        </div>
      </div>

      <!-- FAQs -->
      <div class="mt-20 max-w-3xl mx-auto">
        <h2 class="text-3xl font-display font-bold text-white text-center mb-10">Frequently Asked Questions</h2>
        <div class="space-y-4">
          <div
            v-for="faq in [
              { q: 'Do I own the music generated?', a: 'Yes! All music generated on MusicalVibe is 100% owned by you. We retain no rights to your creations.' },
              { q: 'Can I distribute to all platforms at once?', a: 'Yes, with a Creator plan or higher. Select all platforms in the distribution flow and your track goes live everywhere simultaneously.' },
              { q: 'How long does distribution take?', a: 'Most platforms go live within 24-48 hours. Some platforms like iTunes may take up to 7 days for the first submission.' },
              { q: 'Can I cancel my subscription?', a: 'Yes, cancel anytime. Your tracks and distributions remain active until the end of the billing period.' },
            ]"
            :key="faq.q"
            class="glass-card p-6"
          >
            <h3 class="text-white font-semibold mb-2">{{ faq.q }}</h3>
            <p class="text-mv-text-muted text-sm leading-relaxed">{{ faq.a }}</p>
          </div>
        </div>
      </div>
    </div>

    <AppFooter />
  </div>
</template>
