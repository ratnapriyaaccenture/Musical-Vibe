<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAudioRecorder } from '@/composables/useAudioRecorder'
import { useGenerationStore } from '@/stores/generation.store'
import { useTrackStore } from '@/stores/track.store'
import { usePlayerStore } from '@/stores/player.store'
import WaveformVisualizer from '@/components/audio/WaveformVisualizer.vue'
import MvButton from '@/components/ui/MvButton.vue'
import MvCard from '@/components/ui/MvCard.vue'
import MvProgress from '@/components/ui/MvProgress.vue'
import type { GenerationParams, MusicGenre, MusicMood } from '@musical-vibe/shared-types'

const recorder = useAudioRecorder()
const genStore = useGenerationStore()
const trackStore = useTrackStore()
const player = usePlayerStore()

// Step: 1=record, 2=style, 3=generating, 4=preview
const step = ref(1)
const recordedBlob = ref<Blob | null>(null)
const generatedTrackId = ref<string | null>(null)

// Style params
const params = ref<GenerationParams>({
  genre: 'pop',
  mood: ['happy'],
  tempo: 'medium',
  style: 'electronic',
  energy: 70,
})

const genres: { id: MusicGenre; icon: string; label: string }[] = [
  { id: 'pop',        icon: '🎤', label: 'Pop' },
  { id: 'rock',       icon: '🎸', label: 'Rock' },
  { id: 'jazz',       icon: '🎷', label: 'Jazz' },
  { id: 'classical',  icon: '🎻', label: 'Classical' },
  { id: 'hip-hop',    icon: '🎧', label: 'Hip-Hop' },
  { id: 'electronic', icon: '🎛', label: 'Electronic' },
  { id: 'r&b',        icon: '🎶', label: 'R&B' },
  { id: 'lo-fi',      icon: '☕', label: 'Lo-Fi' },
]

const moods: { id: MusicMood; icon: string }[] = [
  { id: 'happy',     icon: '😊' },
  { id: 'energetic', icon: '⚡' },
  { id: 'calm',      icon: '🌊' },
  { id: 'epic',      icon: '🔥' },
  { id: 'romantic',  icon: '💜' },
  { id: 'dark',      icon: '🌑' },
]

function toggleMood(mood: MusicMood) {
  const idx = params.value.mood.indexOf(mood)
  if (idx === -1) {
    if (params.value.mood.length < 3) params.value.mood.push(mood)
  } else {
    params.value.mood.splice(idx, 1)
  }
}

function formatDuration(s: number) {
  return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`
}

async function startRecording() {
  await recorder.startRecording()
}

async function stopAndNext() {
  const blob = await recorder.stopRecording()
  recordedBlob.value = blob
  step.value = 2
}

async function generateMusic() {
  if (!recordedBlob.value) return
  step.value = 3
  const trackId = await genStore.uploadAudio(recordedBlob.value)
  await genStore.startGeneration(trackId, params.value)
  generatedTrackId.value = trackId

  // Watch for completion
  const check = setInterval(() => {
    if (genStore.currentJob?.status === 'completed') {
      clearInterval(check)
      trackStore.fetchTrack(trackId).then(() => {
        step.value = 4
      })
    } else if (genStore.currentJob?.status === 'failed') {
      clearInterval(check)
      step.value = 2
    }
  }, 1500)
}

async function downloadTrack() {
  if (!generatedTrackId.value) return
  const url = await trackStore.getDownloadUrl(generatedTrackId.value)
  const a = document.createElement('a')
  a.href = url
  a.download = `musical-vibe-track.mp3`
  a.click()
}

function startOver() {
  genStore.reset()
  recordedBlob.value = null
  generatedTrackId.value = null
  step.value = 1
}

const generatedTrack = computed(() =>
  generatedTrackId.value ? trackStore.tracks.find(t => t.id === generatedTrackId.value) ?? null : null
)
</script>

<template>
  <div class="p-6 lg:p-8 max-w-4xl mx-auto">
    <!-- Step indicator -->
    <div class="flex items-center gap-0 mb-10">
      <div
        v-for="(label, i) in ['Record', 'Style', 'Generate', 'Preview']"
        :key="i"
        class="flex items-center"
      >
        <div class="flex flex-col items-center">
          <div
            class="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300"
            :class="[
              step === i + 1 ? 'bg-mv-gold text-mv-deep shadow-gold' : '',
              step > i + 1  ? 'bg-mv-gold/20 text-mv-gold border border-mv-gold/40' : '',
              step < i + 1  ? 'bg-white/10 text-mv-text-muted' : '',
            ]"
          >
            {{ step > i + 1 ? '✓' : i + 1 }}
          </div>
          <span class="text-xs mt-1 hidden sm:block"
            :class="step === i + 1 ? 'text-mv-gold' : 'text-mv-text-muted'"
          >{{ label }}</span>
        </div>
        <div v-if="i < 3" class="h-0.5 w-16 sm:w-24 mx-1"
          :class="step > i + 1 ? 'bg-mv-gold/40' : 'bg-white/10'"
        />
      </div>
    </div>

    <!-- ── STEP 1: RECORD ── -->
    <div v-if="step === 1">
      <MvCard class="text-center py-12">
        <h2 class="text-2xl font-display font-bold text-white mb-2">Record Your Sound</h2>
        <p class="text-mv-text-muted mb-10 max-w-md mx-auto text-sm">
          Hum a melody, sing a tune, clap a beat, or play an instrument. Anything goes — our AI will transform it.
        </p>

        <!-- Mic button -->
        <div class="flex justify-center mb-8">
          <button
            class="relative w-36 h-36 rounded-full flex items-center justify-center transition-all duration-300 focus:outline-none"
            :class="recorder.isRecording.value
              ? 'bg-red-600 shadow-[0_0_40px_rgba(239,68,68,0.6)] scale-110 animate-pulse-glow'
              : 'bg-gradient-to-br from-mv-gold to-mv-gold-mid shadow-gold hover:scale-105'"
            @click="recorder.isRecording.value ? stopAndNext() : startRecording()"
          >
            <span v-if="!recorder.isRecording.value" class="text-5xl">🎙</span>
            <span v-else class="text-5xl">⏹</span>
            <!-- Pulse rings when recording -->
            <template v-if="recorder.isRecording.value">
              <span class="absolute inset-0 rounded-full bg-red-500/30 animate-ping" />
              <span class="absolute -inset-4 rounded-full border border-red-500/30 animate-ping" style="animation-delay: 0.3s;" />
            </template>
          </button>
        </div>

        <!-- Waveform -->
        <div class="max-w-md mx-auto mb-6 h-16 bg-mv-surface/50 rounded-xl overflow-hidden">
          <WaveformVisualizer :analyser="recorder.analyser.value" :height="64" />
        </div>

        <!-- Timer -->
        <div class="font-orbitron text-3xl font-bold mb-4" :class="recorder.isRecording.value ? 'text-red-400' : 'text-mv-text-muted'">
          {{ formatDuration(recorder.duration.value) }}
        </div>

        <p v-if="!recorder.isRecording.value" class="text-mv-text-muted text-sm">
          Tap the microphone to start recording
        </p>
        <p v-else class="text-red-400 text-sm animate-pulse">Recording... tap to stop</p>

        <p v-if="recorder.error.value" class="text-red-400 text-sm mt-4">{{ recorder.error.value }}</p>
      </MvCard>
    </div>

    <!-- ── STEP 2: STYLE ── -->
    <div v-else-if="step === 2" class="space-y-6">
      <MvCard>
        <h2 class="text-xl font-display font-bold text-white mb-6">Choose Your Style</h2>

        <!-- Genre -->
        <div class="mb-6">
          <h3 class="text-sm font-semibold text-mv-text-muted uppercase tracking-wider mb-3">Genre</h3>
          <div class="grid grid-cols-4 sm:grid-cols-8 gap-2">
            <button
              v-for="g in genres"
              :key="g.id"
              class="flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all duration-150"
              :class="params.genre === g.id
                ? 'border-mv-gold bg-mv-gold/10 text-mv-gold'
                : 'border-white/10 text-mv-text-muted hover:border-white/30 hover:text-white'"
              @click="params.genre = g.id"
            >
              <span class="text-xl">{{ g.icon }}</span>
              <span class="text-xs font-medium">{{ g.label }}</span>
            </button>
          </div>
        </div>

        <!-- Mood -->
        <div class="mb-6">
          <h3 class="text-sm font-semibold text-mv-text-muted uppercase tracking-wider mb-3">
            Mood <span class="text-mv-text-muted font-normal normal-case">(select up to 3)</span>
          </h3>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="m in moods"
              :key="m.id"
              class="flex items-center gap-2 px-4 py-2 rounded-xl border transition-all duration-150 text-sm font-medium"
              :class="params.mood.includes(m.id)
                ? 'border-mv-purple bg-mv-purple/20 text-mv-purple-neon'
                : 'border-white/10 text-mv-text-muted hover:border-white/30 hover:text-white'"
              @click="toggleMood(m.id)"
            >
              <span>{{ m.icon }}</span>
              <span class="capitalize">{{ m.id }}</span>
            </button>
          </div>
        </div>

        <!-- Tempo -->
        <div class="mb-6">
          <h3 class="text-sm font-semibold text-mv-text-muted uppercase tracking-wider mb-3">Tempo</h3>
          <div class="flex gap-3">
            <button
              v-for="t in ['slow', 'medium', 'fast'] as const"
              :key="t"
              class="flex-1 py-3 rounded-xl border transition-all text-sm font-medium capitalize"
              :class="params.tempo === t
                ? 'border-mv-cyan bg-mv-cyan/10 text-mv-cyan'
                : 'border-white/10 text-mv-text-muted hover:border-white/30 hover:text-white'"
              @click="params.tempo = t"
            >
              {{ t }}
            </button>
          </div>
        </div>

        <!-- Style -->
        <div class="mb-6">
          <h3 class="text-sm font-semibold text-mv-text-muted uppercase tracking-wider mb-3">Production Style</h3>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              v-for="s in ['acoustic', 'electronic', 'orchestral', 'hybrid'] as const"
              :key="s"
              class="py-3 rounded-xl border transition-all text-sm font-medium capitalize"
              :class="params.style === s
                ? 'border-mv-gold bg-mv-gold/10 text-mv-gold'
                : 'border-white/10 text-mv-text-muted hover:border-white/30 hover:text-white'"
              @click="params.style = s"
            >
              {{ s }}
            </button>
          </div>
        </div>

        <!-- Energy slider -->
        <div class="mb-8">
          <div class="flex justify-between items-center mb-3">
            <h3 class="text-sm font-semibold text-mv-text-muted uppercase tracking-wider">Energy</h3>
            <span class="font-orbitron text-mv-gold text-sm">{{ params.energy }}%</span>
          </div>
          <input
            type="range" min="0" max="100" step="5"
            v-model.number="params.energy"
            class="w-full"
            style="accent-color: #F0C040;"
          />
          <div class="flex justify-between text-xs text-mv-text-muted mt-1">
            <span>Chill</span><span>Moderate</span><span>Explosive</span>
          </div>
        </div>

        <div class="flex gap-3">
          <MvButton variant="ghost" @click="step = 1">← Back</MvButton>
          <MvButton class="flex-1" size="lg" @click="generateMusic">
            ✨ Generate Music
          </MvButton>
        </div>
      </MvCard>
    </div>

    <!-- ── STEP 3: GENERATING ── -->
    <div v-else-if="step === 3">
      <MvCard class="text-center py-16">
        <!-- Animated logo -->
        <div class="relative w-32 h-32 mx-auto mb-8">
          <div class="absolute inset-0 rounded-full bg-gradient-to-br from-mv-purple to-mv-cyan animate-spin-slow opacity-30" />
          <div class="absolute inset-2 rounded-full bg-mv-deep flex items-center justify-center">
            <span class="text-5xl animate-pulse">✨</span>
          </div>
          <!-- Orbiting notes -->
          <div
            v-for="(sym, i) in ['♩', '♪', '♫', '♬']"
            :key="i"
            class="absolute text-mv-gold text-sm"
            :style="`
              top: 50%; left: 50%;
              transform-origin: 0 0;
              animation: orbitNote ${3 + i * 0.5}s linear infinite;
              --angle: ${i * 90}deg;
            `"
          >
            {{ sym }}
          </div>
        </div>

        <h2 class="text-2xl font-display font-bold text-white mb-3">
          Creating Your Track
        </h2>
        <p class="text-mv-text-muted text-sm mb-8 max-w-sm mx-auto">
          Our AI is composing a professional {{ params.genre }} track based on your recording. This takes about 1–2 minutes.
        </p>

        <!-- Progress -->
        <div class="max-w-sm mx-auto mb-4">
          <MvProgress
            :value="genStore.currentJob?.progress ?? 0"
            variant="purple"
            :show-percent="true"
            :animated="true"
          />
        </div>

        <!-- Status message -->
        <p class="text-mv-purple-neon text-sm font-medium">
          <template v-if="(genStore.currentJob?.progress ?? 0) < 30">Analyzing your recording...</template>
          <template v-else-if="(genStore.currentJob?.progress ?? 0) < 60">Composing melody and harmony...</template>
          <template v-else-if="(genStore.currentJob?.progress ?? 0) < 85">Mixing and mastering...</template>
          <template v-else>Finalizing your track...</template>
        </p>

        <!-- Equalizer animation -->
        <div class="flex items-end justify-center gap-1 mt-8 h-10">
          <div
            v-for="i in 12"
            :key="i"
            class="w-2 bg-gradient-to-t from-mv-purple to-mv-cyan rounded-full"
            :style="`
              animation: eqBar ${0.6 + (i % 5) * 0.15}s ease-in-out infinite ${(i % 4) * 0.1}s;
              height: ${12 + (i % 4) * 8}px;
            `"
          />
        </div>
      </MvCard>
    </div>

    <!-- ── STEP 4: PREVIEW ── -->
    <div v-else-if="step === 4" class="space-y-6">
      <MvCard>
        <div class="flex items-center gap-3 mb-6">
          <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-mv-purple to-mv-cyan flex items-center justify-center text-3xl">🎵</div>
          <div>
            <h2 class="text-xl font-display font-bold text-white">Your Track is Ready!</h2>
            <p class="text-mv-text-muted text-sm">{{ generatedTrack?.metadata.genre }} · {{ params.style }} · {{ params.tempo }} tempo</p>
          </div>
        </div>

        <!-- Waveform + player -->
        <div class="bg-mv-surface/50 rounded-2xl p-4 mb-6">
          <WaveformVisualizer :waveform-data="generatedTrack?.waveformData" :height="80" />
          <div class="flex items-center gap-3 mt-3">
            <button
              class="w-12 h-12 rounded-full bg-mv-gold flex items-center justify-center text-mv-deep text-xl font-bold hover:bg-mv-gold-shine transition-colors"
              @click="generatedTrack && player.play(generatedTrack)"
            >
              {{ player.isPlaying && player.currentTrack?.id === generatedTrack?.id ? '⏸' : '▶' }}
            </button>
            <div class="flex-1">
              <p class="text-sm font-semibold text-white">{{ generatedTrack?.title || 'My New Track' }}</p>
              <p class="text-xs text-mv-text-muted">
                {{ generatedTrack?.generatedAudio?.durationSeconds
                  ? `${Math.floor(generatedTrack.generatedAudio.durationSeconds / 60)}:${(generatedTrack.generatedAudio.durationSeconds % 60).toString().padStart(2, '0')}`
                  : '3:24'
                }} · {{ generatedTrack?.generatedAudio?.bpm ?? 120 }} BPM · {{ generatedTrack?.generatedAudio?.key ?? 'C Major' }}
              </p>
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <MvButton variant="ghost" @click="startOver">
            🎙 Record Again
          </MvButton>
          <MvButton variant="purple" @click="downloadTrack">
            ⬇ Download MP3
          </MvButton>
          <MvButton @click="$router.push('/dashboard/distribute')">
            🌍 Distribute Now
          </MvButton>
        </div>
      </MvCard>

      <!-- Tips -->
      <MvCard variant="purple" class="p-5">
        <h3 class="text-white font-semibold mb-3">Next Steps</h3>
        <ul class="space-y-2 text-sm text-mv-text-muted">
          <li class="flex items-center gap-2"><span class="text-mv-gold">♪</span> Edit the track title and metadata in your Library</li>
          <li class="flex items-center gap-2"><span class="text-mv-gold">♪</span> Distribute to Spotify, Apple Music and 150+ platforms</li>
          <li class="flex items-center gap-2"><span class="text-mv-gold">♪</span> Download in FLAC quality (Pro plan)</li>
          <li class="flex items-center gap-2"><span class="text-mv-gold">♪</span> Track your streams and earnings in Analytics</li>
        </ul>
      </MvCard>
    </div>
  </div>
</template>

<style scoped>
@keyframes orbitNote {
  from { transform: rotate(var(--angle, 0deg)) translateX(56px) rotate(calc(-1 * var(--angle, 0deg))); }
  to   { transform: rotate(calc(var(--angle, 0deg) + 360deg)) translateX(56px) rotate(calc(-1 * (var(--angle, 0deg) + 360deg))); }
}
</style>
