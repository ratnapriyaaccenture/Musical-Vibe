import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Track } from '@musical-vibe/shared-types'
import { Howl } from 'howler'

export const usePlayerStore = defineStore('player', () => {
  const currentTrack = ref<Track | null>(null)
  const isPlaying = ref(false)
  const currentTime = ref(0)
  const duration = ref(0)
  const volume = ref(0.8)
  let howl: Howl | null = null
  let rafId: number | null = null

  const progress = computed(() =>
    duration.value > 0 ? (currentTime.value / duration.value) * 100 : 0
  )

  function play(track: Track) {
    if (currentTrack.value?.id === track.id && howl) {
      if (isPlaying.value) {
        howl.pause()
        isPlaying.value = false
        cancelRaf()
      } else {
        howl.play()
        isPlaying.value = true
        startRaf()
      }
      return
    }

    stop()
    currentTrack.value = track
    const src = track.generatedAudio?.mp3Url ?? ''
    howl = new Howl({
      src: [src],
      html5: true,
      volume: volume.value,
      onplay: () => {
        isPlaying.value = true
        duration.value = howl?.duration() ?? 0
        startRaf()
      },
      onpause: () => {
        isPlaying.value = false
        cancelRaf()
      },
      onend: () => {
        isPlaying.value = false
        currentTime.value = 0
        cancelRaf()
      },
    })
    howl.play()
  }

  function stop() {
    howl?.unload()
    howl = null
    isPlaying.value = false
    currentTime.value = 0
    duration.value = 0
    cancelRaf()
  }

  function seek(percent: number) {
    if (!howl) return
    const time = (percent / 100) * duration.value
    howl.seek(time)
    currentTime.value = time
  }

  function setVolume(v: number) {
    volume.value = v
    howl?.volume(v)
  }

  function startRaf() {
    const tick = () => {
      if (howl && isPlaying.value) {
        currentTime.value = (howl.seek() as number) || 0
        rafId = requestAnimationFrame(tick)
      }
    }
    rafId = requestAnimationFrame(tick)
  }

  function cancelRaf() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
  }

  return {
    currentTrack, isPlaying, currentTime, duration, volume, progress,
    play, stop, seek, setVolume,
  }
})
