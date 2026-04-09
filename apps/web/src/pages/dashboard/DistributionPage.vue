<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useTrackStore } from '@/stores/track.store'
import { paymentService } from '@/services/payment.service'
import MvButton from '@/components/ui/MvButton.vue'
import MvCard from '@/components/ui/MvCard.vue'
import MvModal from '@/components/ui/MvModal.vue'
import type { OTTPlatform } from '@musical-vibe/shared-types'

const tracks = useTrackStore()
const showModal = ref(false)
const selectedTrackId = ref<string | null>(null)
const selectedPlatforms = ref<OTTPlatform[]>([])
const isSubmitting = ref(false)
const step = ref<'track' | 'platforms' | 'payment' | 'success'>('track')

onMounted(() => tracks.fetchTracks())

const platforms: { id: OTTPlatform; name: string; icon: string; color: string }[] = [
  { id: 'spotify',       name: 'Spotify',       icon: '♫', color: '#1DB954' },
  { id: 'apple_music',   name: 'Apple Music',   icon: '♪', color: '#FC3C44' },
  { id: 'youtube_music', name: 'YouTube Music', icon: '▶', color: '#FF0000' },
  { id: 'amazon_music',  name: 'Amazon Music',  icon: '♬', color: '#00A8E1' },
  { id: 'tidal',         name: 'Tidal',         icon: '〜', color: '#00FFFF' },
  { id: 'deezer',        name: 'Deezer',        icon: '≋', color: '#A238FF' },
  { id: 'pandora',       name: 'Pandora',       icon: '⊕', color: '#3668FF' },
  { id: 'soundcloud',    name: 'SoundCloud',    icon: '◉', color: '#FF5500' },
]

function togglePlatform(id: OTTPlatform) {
  const idx = selectedPlatforms.value.indexOf(id)
  if (idx === -1) selectedPlatforms.value.push(id)
  else selectedPlatforms.value.splice(idx, 1)
}

async function distribute() {
  if (!selectedTrackId.value || selectedPlatforms.value.length === 0) return
  isSubmitting.value = true
  try {
    // Create payment intent for distribution
    const { clientSecret } = await paymentService.createDistributionPayment(
      selectedTrackId.value,
      selectedPlatforms.value
    )
    // In production: use Stripe.js to confirm payment, then webhook triggers distribution
    step.value = 'success'
  } catch {
    // handle error
  } finally {
    isSubmitting.value = false
  }
}

const distributionPrice = (n: number) => (n * 199 / 100).toFixed(2)
</script>

<template>
  <div class="p-6 lg:p-8">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
      <div>
        <h1 class="text-2xl font-display font-bold text-white">Distribute Music</h1>
        <p class="text-mv-text-muted text-sm mt-1">Get your tracks on every major streaming platform</p>
      </div>
      <MvButton @click="showModal = true; step = 'track'">
        🌍 Distribute a Track
      </MvButton>
    </div>

    <!-- Platform overview cards -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
      <div
        v-for="p in platforms"
        :key="p.id"
        class="glass-card p-5 text-center hover:-translate-y-1 transition-all"
      >
        <div
          class="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center text-2xl"
          :style="`background: ${p.color}20; color: ${p.color}; border: 1px solid ${p.color}40;`"
        >
          {{ p.icon }}
        </div>
        <p class="text-sm font-semibold text-white">{{ p.name }}</p>
        <p class="text-xs text-mv-text-muted mt-1">$1.99 / track</p>
      </div>
    </div>

    <!-- Benefits -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
      <MvCard
        v-for="b in [
          { icon: '💰', title: '100% Royalties', desc: 'You keep every cent. We earn from distribution fees, not your revenue.' },
          { icon: '⚡', title: 'Fast Distribution', desc: 'Tracks go live within 24-48 hours on most platforms.' },
          { icon: '📊', title: 'Revenue Tracking', desc: 'Monitor streams and earnings across all platforms in real-time.' },
        ]"
        :key="b.title"
        class="text-center"
      >
        <div class="text-4xl mb-3">{{ b.icon }}</div>
        <h3 class="text-white font-semibold mb-2">{{ b.title }}</h3>
        <p class="text-mv-text-muted text-sm">{{ b.desc }}</p>
      </MvCard>
    </div>

    <!-- Distribution modal -->
    <MvModal
      v-if="showModal"
      :title="step === 'success' ? 'Distribution Submitted!' : 'Distribute Your Track'"
      size="lg"
      @close="showModal = false; step = 'track'"
    >
      <!-- Step: select track -->
      <div v-if="step === 'track'" class="space-y-4">
        <p class="text-mv-text-muted text-sm">Choose a track to distribute</p>
        <div class="space-y-3 max-h-72 overflow-y-auto">
          <button
            v-for="track in tracks.tracks.filter(t => t.status === 'ready')"
            :key="track.id"
            class="w-full flex items-center gap-3 p-4 rounded-xl border transition-all text-left"
            :class="selectedTrackId === track.id
              ? 'border-mv-gold bg-mv-gold/10'
              : 'border-white/10 hover:border-white/30'"
            @click="selectedTrackId = track.id"
          >
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-mv-purple/30 to-mv-cyan/30 flex items-center justify-center">🎵</div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold text-white truncate">{{ track.title || 'Untitled Track' }}</p>
              <p class="text-xs text-mv-text-muted">{{ track.metadata.genre }}</p>
            </div>
            <div v-if="selectedTrackId === track.id" class="w-5 h-5 rounded-full bg-mv-gold flex items-center justify-center text-mv-deep text-xs">✓</div>
          </button>
        </div>
        <div class="flex justify-end gap-3 pt-4 border-t border-white/5">
          <MvButton variant="ghost" @click="showModal = false">Cancel</MvButton>
          <MvButton :disabled="!selectedTrackId" @click="step = 'platforms'">Next →</MvButton>
        </div>
      </div>

      <!-- Step: select platforms -->
      <div v-else-if="step === 'platforms'" class="space-y-4">
        <p class="text-mv-text-muted text-sm">Select platforms to distribute to ($1.99 per platform)</p>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            v-for="p in platforms"
            :key="p.id"
            class="flex flex-col items-center gap-2 p-4 rounded-xl border transition-all"
            :class="selectedPlatforms.includes(p.id)
              ? 'border-mv-gold bg-mv-gold/10'
              : 'border-white/10 hover:border-white/30'"
            @click="togglePlatform(p.id)"
          >
            <div class="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
              :style="`background: ${p.color}20; color: ${p.color};`"
            >{{ p.icon }}</div>
            <span class="text-xs font-medium text-white">{{ p.name }}</span>
            <span v-if="selectedPlatforms.includes(p.id)" class="text-xs text-mv-gold">Selected</span>
          </button>
        </div>
        <div class="glass-card p-4 flex justify-between items-center">
          <div>
            <p class="text-sm text-white font-medium">{{ selectedPlatforms.length }} platforms selected</p>
            <p class="text-xs text-mv-text-muted">One-time distribution fee</p>
          </div>
          <div class="text-xl font-orbitron font-bold text-mv-gold">
            ${{ distributionPrice(selectedPlatforms.length) }}
          </div>
        </div>
        <div class="flex justify-between gap-3 pt-4 border-t border-white/5">
          <MvButton variant="ghost" @click="step = 'track'">← Back</MvButton>
          <MvButton :disabled="selectedPlatforms.length === 0" :loading="isSubmitting" @click="distribute">
            Pay & Distribute 🌍
          </MvButton>
        </div>
      </div>

      <!-- Success -->
      <div v-else-if="step === 'success'" class="text-center py-8">
        <div class="text-6xl mb-4">🎉</div>
        <h3 class="text-xl font-display font-bold text-white mb-2">Submitted for Distribution!</h3>
        <p class="text-mv-text-muted text-sm mb-6 max-w-sm mx-auto">
          Your track will be live on {{ selectedPlatforms.length }} platform{{ selectedPlatforms.length > 1 ? 's' : '' }} within 24-48 hours.
          You'll receive an email when it goes live.
        </p>
        <div class="flex flex-wrap gap-2 justify-center mb-6">
          <span
            v-for="pId in selectedPlatforms"
            :key="pId"
            class="px-3 py-1 rounded-full text-xs font-medium border"
            :style="`border-color: ${platforms.find(p => p.id === pId)?.color}40; color: ${platforms.find(p => p.id === pId)?.color};`"
          >
            {{ platforms.find(p => p.id === pId)?.name }}
          </span>
        </div>
        <MvButton @click="showModal = false; step = 'track'">Done</MvButton>
      </div>
    </MvModal>
  </div>
</template>
