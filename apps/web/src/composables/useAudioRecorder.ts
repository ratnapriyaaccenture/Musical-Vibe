import { ref, onUnmounted } from 'vue'

export function useAudioRecorder() {
  const isRecording = ref(false)
  const isPaused = ref(false)
  const duration = ref(0)
  const error = ref<string | null>(null)
  const analyser = ref<AnalyserNode | null>(null)
  const audioData = ref<Uint8Array>(new Uint8Array(0))

  let mediaRecorder: MediaRecorder | null = null
  let audioChunks: Blob[] = []
  let stream: MediaStream | null = null
  let audioContext: AudioContext | null = null
  let timerInterval: ReturnType<typeof setInterval> | null = null
  let animFrameId: number | null = null

  async function startRecording() {
    error.value = null
    audioChunks = []
    duration.value = 0

    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false })
      audioContext = new AudioContext()
      const source = audioContext.createMediaStreamSource(stream)
      analyser.value = audioContext.createAnalyser()
      analyser.value.fftSize = 512
      analyser.value.smoothingTimeConstant = 0.8
      source.connect(analyser.value)
      audioData.value = new Uint8Array(analyser.value.frequencyBinCount)

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm'
      mediaRecorder = new MediaRecorder(stream, { mimeType })
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunks.push(e.data)
      }
      mediaRecorder.start(100)

      isRecording.value = true
      isPaused.value = false
      timerInterval = setInterval(() => { duration.value++ }, 1000)
      tickAnalyser()
    } catch (err: any) {
      error.value = err.name === 'NotAllowedError'
        ? 'Microphone permission denied. Please allow microphone access.'
        : `Recording error: ${err.message}`
    }
  }

  function pauseRecording() {
    if (mediaRecorder?.state === 'recording') {
      mediaRecorder.pause()
      isPaused.value = true
      clearInterval(timerInterval!)
    }
  }

  function resumeRecording() {
    if (mediaRecorder?.state === 'paused') {
      mediaRecorder.resume()
      isPaused.value = false
      timerInterval = setInterval(() => { duration.value++ }, 1000)
    }
  }

  function stopRecording(): Promise<Blob> {
    return new Promise((resolve) => {
      if (!mediaRecorder) return resolve(new Blob())
      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunks, { type: 'audio/webm' })
        cleanup()
        resolve(blob)
      }
      mediaRecorder.stop()
    })
  }

  function cancelRecording() {
    mediaRecorder?.stop()
    cleanup()
    audioChunks = []
    duration.value = 0
  }

  function tickAnalyser() {
    if (!analyser.value || !isRecording.value) return
    analyser.value.getByteTimeDomainData(audioData.value)
    animFrameId = requestAnimationFrame(tickAnalyser)
  }

  function cleanup() {
    isRecording.value = false
    isPaused.value = false
    clearInterval(timerInterval!)
    if (animFrameId) cancelAnimationFrame(animFrameId)
    stream?.getTracks().forEach((t) => t.stop())
    audioContext?.close()
    analyser.value = null
    stream = null
    audioContext = null
    mediaRecorder = null
  }

  onUnmounted(cleanup)

  return {
    isRecording, isPaused, duration, error, analyser, audioData,
    startRecording, pauseRecording, resumeRecording, stopRecording, cancelRecording,
  }
}
