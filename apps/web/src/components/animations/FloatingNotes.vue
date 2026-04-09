<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

interface NoteParticle {
  id: number
  symbol: string
  x: number
  y: number
  size: number
  opacity: number
  speed: number
  drift: number
  rotation: number
  rotationSpeed: number
  color: string
}

const SYMBOLS = ['♩', '♪', '♫', '♬', '𝄞', '𝄢', '♭', '♯', '𝅘𝅥𝅮', '𝅘𝅥𝅯']
const COLORS = [
  'rgba(240, 192, 64, ',
  'rgba(139, 92, 246, ',
  'rgba(34, 211, 238, ',
  'rgba(192, 132, 252, ',
  'rgba(255, 224, 128, ',
]

const notes = ref<NoteParticle[]>([])
let animFrameId: number | null = null
let nextId = 0

function createNote(): NoteParticle {
  const color = COLORS[Math.floor(Math.random() * COLORS.length)]
  return {
    id: nextId++,
    symbol: SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
    x: Math.random() * 100,
    y: 110 + Math.random() * 20,
    size: 14 + Math.random() * 22,
    opacity: 0,
    speed: 0.04 + Math.random() * 0.08,
    drift: (Math.random() - 0.5) * 0.03,
    rotation: Math.random() * 360,
    rotationSpeed: (Math.random() - 0.5) * 1.2,
    color,
  }
}

function tick() {
  // Spawn notes to maintain count
  while (notes.value.length < 18) {
    notes.value.push(createNote())
  }

  notes.value = notes.value
    .map((n) => ({
      ...n,
      y: n.y - n.speed,
      x: n.x + n.drift,
      rotation: n.rotation + n.rotationSpeed,
      opacity: n.y > 80
        ? Math.min(0.25, n.opacity + 0.005)
        : Math.max(0, n.opacity - 0.008),
    }))
    .filter((n) => n.y > -10)

  animFrameId = requestAnimationFrame(tick)
}

onMounted(() => {
  // Pre-seed at various heights
  for (let i = 0; i < 18; i++) {
    const n = createNote()
    n.y = Math.random() * 110
    n.opacity = Math.random() * 0.2
    notes.value.push(n)
  }
  tick()
})

onUnmounted(() => {
  if (animFrameId) cancelAnimationFrame(animFrameId)
})
</script>

<template>
  <div class="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
    <div
      v-for="note in notes"
      :key="note.id"
      class="absolute select-none"
      :style="{
        left: `${note.x}%`,
        top: `${note.y}%`,
        fontSize: `${note.size}px`,
        opacity: note.opacity,
        transform: `rotate(${note.rotation}deg)`,
        color: `${note.color}${note.opacity})`,
        filter: `blur(${note.opacity < 0.1 ? 1 : 0}px)`,
        transition: 'none',
        willChange: 'transform, opacity',
      }"
    >
      {{ note.symbol }}
    </div>

    <!-- Ambient gradient orbs -->
    <div class="absolute top-1/4 left-1/4 w-96 h-96 rounded-full animate-glow-pulse"
      style="background: radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%);"
    />
    <div class="absolute bottom-1/3 right-1/4 w-80 h-80 rounded-full animate-glow-pulse"
      style="background: radial-gradient(circle, rgba(240,192,64,0.06) 0%, transparent 70%); animation-delay: 1.5s;"
    />
    <div class="absolute top-2/3 left-1/2 w-72 h-72 rounded-full animate-glow-pulse"
      style="background: radial-gradient(circle, rgba(34,211,238,0.05) 0%, transparent 70%); animation-delay: 3s;"
    />
  </div>
</template>
