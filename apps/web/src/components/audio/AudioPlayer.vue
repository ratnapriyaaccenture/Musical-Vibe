<script setup lang="ts">
import { usePlayerStore } from '@/stores/player.store'
import MvProgress from '@/components/ui/MvProgress.vue'

const player = usePlayerStore()

function formatTime(s: number) {
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return `${m}:${sec.toString().padStart(2, '0')}`
}
</script>

<template>
  <div
    v-if="player.currentTrack"
    class="h-20 bg-mv-dark/90 backdrop-blur-glass border-t border-white/5 flex items-center gap-4 px-4 sm:px-6"
  >
    <!-- Cover / info -->
    <div class="flex items-center gap-3 min-w-0 w-48 sm:w-64 flex-shrink-0">
      <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-mv-purple to-mv-cyan flex items-center justify-center text-2xl flex-shrink-0">
        🎵
      </div>
      <div class="min-w-0">
        <p class="text-sm font-semibold text-white truncate">{{ player.currentTrack.title }}</p>
        <p class="text-xs text-mv-text-muted truncate">{{ player.currentTrack.artistName }}</p>
      </div>
    </div>

    <!-- Controls + progress -->
    <div class="flex-1 flex flex-col items-center gap-1.5 min-w-0">
      <div class="flex items-center gap-4">
        <button
          class="w-10 h-10 rounded-full bg-mv-gold flex items-center justify-center text-mv-deep font-bold hover:bg-mv-gold-shine transition-colors"
          @click="player.currentTrack && player.play(player.currentTrack)"
        >
          {{ player.isPlaying ? '⏸' : '▶' }}
        </button>
        <button class="text-mv-text-muted hover:text-white transition-colors text-xl" @click="player.stop()">
          ⏹
        </button>
      </div>

      <!-- Scrubber -->
      <div class="flex items-center gap-2 w-full max-w-lg">
        <span class="text-xs text-mv-text-muted font-orbitron w-8 text-right">{{ formatTime(player.currentTime) }}</span>
        <div class="flex-1 h-1.5 bg-white/10 rounded-full relative cursor-pointer group"
          @click="(e: MouseEvent) => {
            const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
            player.seek(((e.clientX - rect.left) / rect.width) * 100)
          }"
        >
          <div
            class="h-full bg-gradient-to-r from-mv-gold to-mv-gold-shine rounded-full relative"
            :style="{ width: `${player.progress}%` }"
          >
            <div class="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-mv-gold shadow-gold opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>
        <span class="text-xs text-mv-text-muted font-orbitron w-8">{{ formatTime(player.duration) }}</span>
      </div>
    </div>

    <!-- Volume -->
    <div class="hidden sm:flex items-center gap-2 w-28 flex-shrink-0">
      <span class="text-mv-text-muted text-sm">🔊</span>
      <input
        type="range" min="0" max="1" step="0.01"
        :value="player.volume"
        class="w-full accent-mv-gold"
        @input="(e) => player.setVolume(parseFloat((e.target as HTMLInputElement).value))"
      />
    </div>
  </div>
</template>
