<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import { useTrackStore } from '@/stores/track.store'
import MvCard from '@/components/ui/MvCard.vue'
import MvButton from '@/components/ui/MvButton.vue'

const router = useRouter()
const auth = useAuthStore()
const tracks = useTrackStore()

onMounted(() => tracks.fetchTracks(1, 5))

const stats = computed(() => [
  { icon: '🎵', label: 'Tracks Generated', value: auth.user?.stats.tracksGenerated ?? 0, color: 'text-mv-gold' },
  { icon: '▶',  label: 'Total Streams',    value: (auth.user?.stats.totalStreams ?? 0).toLocaleString(), color: 'text-mv-cyan' },
  { icon: '💰', label: 'Total Revenue',    value: `$${((auth.user?.stats.totalRevenue ?? 0) / 100).toFixed(2)}`, color: 'text-green-400' },
  { icon: '🌍', label: 'Distributions',   value: tracks.tracks.filter(t => t.isDistributed).length, color: 'text-mv-purple-neon' },
])

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
</script>

<template>
  <div class="p-6 lg:p-8 space-y-8">
    <!-- Greeting -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-display font-bold text-white">
          Welcome back, <span class="text-mv-gold">{{ auth.user?.displayName }}</span> 👋
        </h1>
        <p class="text-mv-text-muted text-sm mt-1">Ready to create something amazing today?</p>
      </div>
      <MvButton @click="router.push('/dashboard/studio')">🎙 New Track</MvButton>
    </div>

    <!-- Stats grid -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <MvCard
        v-for="stat in stats"
        :key="stat.label"
        variant="hover"
        class="flex flex-col gap-2"
      >
        <div class="flex items-center gap-2">
          <span class="text-xl">{{ stat.icon }}</span>
          <span class="text-xs text-mv-text-muted">{{ stat.label }}</span>
        </div>
        <div class="text-2xl font-orbitron font-bold" :class="stat.color">{{ stat.value }}</div>
      </MvCard>
    </div>

    <!-- Recent tracks + Quick actions -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Recent tracks -->
      <div class="lg:col-span-2">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-white font-semibold font-display">Recent Tracks</h2>
          <button class="text-mv-gold text-sm hover:text-mv-gold-shine transition-colors" @click="router.push('/dashboard/library')">
            View all →
          </button>
        </div>

        <div v-if="tracks.loading" class="space-y-3">
          <div v-for="i in 3" :key="i" class="glass-card p-4 animate-pulse">
            <div class="flex gap-3">
              <div class="w-12 h-12 rounded-xl bg-white/5" />
              <div class="flex-1 space-y-2">
                <div class="h-3 bg-white/5 rounded w-1/2" />
                <div class="h-2 bg-white/5 rounded w-1/3" />
              </div>
            </div>
          </div>
        </div>

        <div v-else-if="tracks.tracks.length === 0" class="glass-card p-12 text-center">
          <div class="text-5xl mb-4">🎵</div>
          <p class="text-mv-text-muted mb-4">No tracks yet. Create your first one!</p>
          <MvButton @click="router.push('/dashboard/studio')">Start Recording</MvButton>
        </div>

        <div v-else class="space-y-3">
          <div
            v-for="track in tracks.tracks"
            :key="track.id"
            class="glass-card p-4 flex items-center gap-4 hover:border-mv-gold/20 transition-all group cursor-pointer"
            @click="router.push('/dashboard/library')"
          >
            <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-mv-purple/30 to-mv-cyan/30 flex items-center justify-center text-xl flex-shrink-0">
              🎵
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold text-white truncate">{{ track.title || 'Untitled Track' }}</p>
              <p class="text-xs text-mv-text-muted">{{ track.metadata.genre }} · {{ formatDate(track.createdAt) }}</p>
            </div>
            <div class="flex items-center gap-2">
              <span
                class="px-2 py-0.5 rounded-full text-xs font-medium"
                :class="{
                  'bg-green-500/20 text-green-400': track.status === 'ready',
                  'bg-mv-purple/20 text-mv-purple-neon': track.status === 'generating',
                  'bg-yellow-500/20 text-yellow-400': track.status === 'queued',
                  'bg-red-500/20 text-red-400': track.status === 'failed',
                }"
              >
                {{ track.status }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick actions -->
      <div class="space-y-4">
        <h2 class="text-white font-semibold font-display">Quick Actions</h2>

        <div class="space-y-3">
          <button
            v-for="action in [
              { icon: '🎙', label: 'Record New Track', sub: 'Start from scratch', to: '/dashboard/studio', color: 'from-mv-gold/20 to-transparent border-mv-gold/20' },
              { icon: '🌍', label: 'Distribute Music', sub: 'Send to streaming platforms', to: '/dashboard/distribute', color: 'from-mv-purple/20 to-transparent border-mv-purple/20' },
              { icon: '⬇',  label: 'Download Tracks', sub: 'MP3, FLAC, or WAV', to: '/dashboard/library', color: 'from-mv-cyan/20 to-transparent border-mv-cyan/20' },
              { icon: '★',  label: 'Upgrade Plan', sub: 'More tracks & features', to: '/plans', color: 'from-green-500/20 to-transparent border-green-500/20' },
            ]"
            :key="action.label"
            class="w-full glass-card p-4 flex items-center gap-3 hover:-translate-y-0.5 transition-all text-left group bg-gradient-to-r"
            :class="action.color"
            @click="router.push(action.to)"
          >
            <span class="text-2xl">{{ action.icon }}</span>
            <div>
              <p class="text-sm font-semibold text-white group-hover:text-mv-gold transition-colors">{{ action.label }}</p>
              <p class="text-xs text-mv-text-muted">{{ action.sub }}</p>
            </div>
            <span class="ml-auto text-mv-text-muted group-hover:text-mv-gold transition-colors">›</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
