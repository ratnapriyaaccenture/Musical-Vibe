import { ref, onMounted, onUnmounted } from 'vue'

export function useWaveform(canvasRef: Ref<HTMLCanvasElement | null>, analyser: Ref<AnalyserNode | null>) {
  let rafId: number | null = null
  const isActive = ref(false)

  function draw() {
    const canvas = canvasRef.value
    const node = analyser.value
    if (!canvas || !node) return

    const ctx = canvas.getContext('2d')!
    const bufferLength = node.frequencyBinCount
    const dataArray = new Uint8Array(bufferLength)
    node.getByteTimeDomainData(dataArray)

    const { width, height } = canvas
    ctx.clearRect(0, 0, width, height)

    // Background
    ctx.fillStyle = 'rgba(5, 5, 8, 0.3)'
    ctx.fillRect(0, 0, width, height)

    // Waveform gradient
    const gradient = ctx.createLinearGradient(0, 0, width, 0)
    gradient.addColorStop(0, '#8B5CF6')
    gradient.addColorStop(0.5, '#22D3EE')
    gradient.addColorStop(1, '#F0C040')

    ctx.lineWidth = 2.5
    ctx.strokeStyle = gradient
    ctx.shadowBlur = 12
    ctx.shadowColor = '#22D3EE'
    ctx.beginPath()

    const sliceWidth = width / bufferLength
    let x = 0
    for (let i = 0; i < bufferLength; i++) {
      const v = dataArray[i] / 128.0
      const y = (v * height) / 2
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
      x += sliceWidth
    }
    ctx.lineTo(width, height / 2)
    ctx.stroke()

    rafId = requestAnimationFrame(draw)
  }

  function start() {
    isActive.value = true
    draw()
  }

  function stop() {
    isActive.value = false
    if (rafId) cancelAnimationFrame(rafId)
    const canvas = canvasRef.value
    if (canvas) {
      const ctx = canvas.getContext('2d')!
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
  }

  onUnmounted(stop)

  return { isActive, start, stop }
}

// Resolve Ref type for TypeScript
import type { Ref } from 'vue'
