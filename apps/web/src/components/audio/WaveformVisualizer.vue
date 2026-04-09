<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'

const props = defineProps<{
  analyser?: AnalyserNode | null
  waveformData?: number[]     // pre-computed for static display
  progress?: number           // 0-100 for playback cursor
  height?: number
  color?: 'gradient' | 'gold' | 'purple' | 'cyan'
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)
let rafId: number | null = null

function drawStatic() {
  const canvas = canvasRef.value
  if (!canvas || !props.waveformData?.length) return
  const ctx = canvas.getContext('2d')!
  const { width, height } = canvas
  ctx.clearRect(0, 0, width, height)

  const data = props.waveformData
  const barWidth = width / data.length
  const midY = height / 2

  const gradient = ctx.createLinearGradient(0, 0, width, 0)
  gradient.addColorStop(0, '#8B5CF6')
  gradient.addColorStop(0.5, '#22D3EE')
  gradient.addColorStop(1, '#F0C040')

  const playedWidth = (props.progress ?? 0) / 100 * width

  data.forEach((v, i) => {
    const x = i * barWidth
    const barH = Math.max(2, v * midY)
    const isPlayed = x < playedWidth

    ctx.fillStyle = isPlayed ? gradient : 'rgba(255,255,255,0.15)'
    ctx.beginPath()
    ctx.roundRect(x + 0.5, midY - barH, Math.max(1, barWidth - 1), barH * 2, 1)
    ctx.fill()
  })

  // Playback cursor
  if ((props.progress ?? 0) > 0) {
    ctx.fillStyle = '#F0C040'
    ctx.fillRect(playedWidth - 1, 0, 2, height)
  }
}

function drawLive() {
  if (!props.analyser || !canvasRef.value) return
  const canvas = canvasRef.value
  const ctx = canvas.getContext('2d')!
  const bufferLength = props.analyser.frequencyBinCount
  const dataArray = new Uint8Array(bufferLength)
  props.analyser.getByteTimeDomainData(dataArray)

  const { width, height } = canvas
  ctx.clearRect(0, 0, width, height)

  const gradient = ctx.createLinearGradient(0, 0, width, 0)
  gradient.addColorStop(0, '#8B5CF6')
  gradient.addColorStop(0.5, '#22D3EE')
  gradient.addColorStop(1, '#F0C040')

  ctx.lineWidth = 2
  ctx.strokeStyle = gradient
  ctx.shadowBlur = 10
  ctx.shadowColor = '#22D3EE'
  ctx.beginPath()

  const slice = width / bufferLength
  let x = 0
  for (let i = 0; i < bufferLength; i++) {
    const y = ((dataArray[i] / 128.0) * height) / 2
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    x += slice
  }
  ctx.lineTo(width, height / 2)
  ctx.stroke()

  rafId = requestAnimationFrame(drawLive)
}

watch(() => props.analyser, (node) => {
  if (rafId) cancelAnimationFrame(rafId)
  if (node) drawLive()
})

watch(() => [props.waveformData, props.progress], () => {
  if (!props.analyser) drawStatic()
})

onMounted(() => {
  if (props.analyser) drawLive()
  else drawStatic()
})

onUnmounted(() => {
  if (rafId) cancelAnimationFrame(rafId)
})
</script>

<template>
  <canvas
    ref="canvasRef"
    class="w-full rounded-lg"
    :height="height ?? 64"
    style="image-rendering: crisp-edges;"
  />
</template>
