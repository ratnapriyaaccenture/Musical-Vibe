<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useTrackStore } from '@/stores/track.store'
import { usePlayerStore } from '@/stores/player.store'
import WaveformVisualizer from '@/components/audio/WaveformVisualizer.vue'
import MvButton from '@/components/ui/MvButton.vue'
import MvCard from '@/components/ui/MvCard.vue'

const tracks = useTrackStore()
const player = usePlayerStore()
const searchQuery = ref('')
const filterStatus = ref('all')

onMounted(() => tracks.fetchTracks())

async function download(id: string) {
  const url = await tracks.getDownloadUrl(id)
  const a = document.createElement('a')
  a.href = url
  a.download = 'track.mp3'
  a.click()
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

const statusColors: Record<string, string> = {
  ready:      'bg-green-500/20 text-green-400',
  generating: 'bg-mv-purple/20 text-mv-purple-neon',
  queued:     'bg-yellow-500/20 text-yellow-400',
  failed:     'bg-red-500/20 text-red-400',
  processing: 'bg-mv-cyan/20 text-mv-cyan',
}
</script>

<template>
  <div class="p-6 lg:p-8">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center mb-8">
      <div>
        <h1 class="text-2xl font-display font-bold text-white">My Library</h1>
        <p class="text-mv-text-muted text-sm mt-1">{{ tracks.totalCount }} tracks generated</p>
      </div>

      <div class="flex items-center gap-3 w-full sm:w-auto">
        <input
          v-model="searchQuery"
          type="search"
          placeholder="Search tracks..."
          class="flex-1 sm:w-56 bg-mv-surface/60 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-mv-text-muted text-sm focus:outline-none focus:border-mv-gold/50 transition-all"
        />
        <select
          v-model="filterStatus"
          class="bg-mv-surface/60 border border-white/10 rounded-xl px-3 py-2.5 text-mv-text-muted text-sm focus:outline-none focus:border-mv-gold/50 transition-all"
        >
          <option value="all">All</option>
          <option value="ready">Ready</option>
          <option value="generating">Generating</option>
          <option value="failed">Failed</option>
        </select>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="tracks.loading" class="space-y-4">
      <div v-for="i in 4" :key="i" class="glass-card p-5 animate-pulse flex gap-4">
        <div class="w-14 h-14 rounded-2xl bg-white/5 flex-shrink-0" />
        <div class="flex-1 space-y-3">
          <div class="h-4 bg-white/5 rounded w-1/3" />
          <div class="h-12 bg-white/5 rounded" />
          <div class="h-3 bg-white/5 rounded w-1/4" />
        </div>
      </div>
    </div>

    <!-- Empty -->
    <div v-else-if="tracks.tracks.length === 0" class="text-center py-24">
      <div class="text-7xl mb-4">🎵</div>
      <h2 class="text-xl font-display font-bold text-white mb-2">No tracks yet</h2>
      <p class="text-mv-text-muted mb-6">Head to the Studio to create your first commercial track</p>
      <RouterLink to="/dashboard/studio">
        <MvButton size="lg">🎙 Go to Studio</MvButton>
      </RouterLink>
    </div>

    <!-- Track list -->
    <div v-else class="space-y-4">
      <div
        v-for="track in tracks.tracks.filter(t =>
          (filterStatus === 'all' || t.status === filterStatus) &&
          (searchQuery === '' || t.title.toLowerCase().includes(searchQuery.toLowerCase()))
        )"
        :key="track.id"
        class="glass-card p-5 hover:border-mv-gold/20 transition-all group"
      >
        <div class="flex items-start gap-4">
          <!-- Play / cover -->
          <button
            class="w-14 h-14 rounded-2xl bg-gradient-to-br from-mv-purple/30 to-mv-cyan/30 flex items-center justify-center text-2xl flex-shrink-0 relative group/play"
            :disabled="track.status !== 'ready'"
            @click="track.status === 'ready' && player.play(track)"
          >
            <span class="transition-all duration-150" :class="player.currentTrack?.id === track.id && player.isPlaying ? '' : 'group-hover/play:scale-125'">
              {{ player.currentTrack?.id === track.id && player.isPlaying ? '⏸' : '▶' }}
            </span>
          </button>

          <!-- Info + waveform -->
          <div class="flex-1 min-w-0">
            <div class="flex items-start justify-between gap-3 mb-2">
              <div>
                <h3 class="text-white font-semibold truncate">{{ track.title || 'Untitled Track' }}</h3>
                <p class="text-xs text-mv-text-muted mt-0.5">
                  {{ track.metadata.genre }} · {{ track.metadata.tempo }} · {{ formatDate(track.createdAt) }}
                </p>
              </div>
              <span class="px-2.5 py-1 rounded-full text-xs font-medium flex-shrink-0"
                :class="statusColors[track.status] ?? 'bg-white/10 text-mv-text-muted'"
              >
                {{ track.status }}
              </span>
            </div>

            <!-- Waveform -->
            <div v-if="track.waveformData && track.status === 'ready'" class="mb-3 h-12">
              <WaveformVisualizer
                :waveform-data="track.waveformData"
                :progress="player.currentTrack?.id === track.id ? player.progress : 0"
                :height="48"
              />
            </div>
            <div v-else-if="track.status !== 'ready'" class="mb-3 h-12 bg-mv-surface/40 rounded-lg flex items-center justify-center">
              <div class="flex items-end gap-1 opacity-30">
                <div v-for="i in 8" :key="i" class="w-1 bg-mv-purple rounded-full"
                  :style="`height: ${8 + Math.random() * 20}px; animation: eqBar ${0.8 + i * 0.1}s ease-in-out infinite ${i * 0.08}s;`"
                />
              </div>
            </div>

            <!-- Track metadata -->
            <div class="flex items-center gap-4 text-xs text-mv-text-muted">
              <span v-if="track.generatedAudio?.bpm">{{ track.generatedAudio.bpm }} BPM</span>
              <span v-if="track.generatedAudio?.key">{{ track.generatedAudio.key }}</span>
              <span>{{ track.streamCount }} streams</span>
              <span>{{ track.downloadCount }} downloads</span>
              <span v-if="track.isDistributed" class="text-mv-gold">🌍 Distributed</span>
            </div>
          </div>
        </div>

        <!-- Actions (show on hover) -->
        <div class="flex items-center gap-2 mt-4 pt-4 border-t border-white/5">
          <MvButton
            variant="ghost" size="sm"
            :disabled="track.status !== 'ready'"
            @click="download(track.id)"
          >
            ⬇ Download
          </MvButton>
          <RouterLink to="/dashboard/distribute">
            <MvButton size="sm" :disabled="track.status !== 'ready'">
              🌍 Distribute
            </MvButton>
          </RouterLink>
          <button
            class="ml-auto text-mv-text-muted hover:text-red-400 transition-colors text-sm px-3 py-1.5 rounded-lg hover:bg-red-500/10"
            @click="tracks.deleteTrack(track.id)"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
