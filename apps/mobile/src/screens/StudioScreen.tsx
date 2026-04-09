import React, { useState, useRef, useEffect } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet, Animated,
  ScrollView, Alert,
} from 'react-native'
import { Audio } from 'expo-av'
import { LinearGradient } from 'expo-linear-gradient'
import { SafeAreaView } from 'react-native-safe-area-context'
import { colors, spacing, radius } from '../theme'

type Step = 'record' | 'style' | 'generating' | 'preview'

const GENRES = [
  { id: 'pop',       icon: '🎤', label: 'Pop' },
  { id: 'rock',      icon: '🎸', label: 'Rock' },
  { id: 'jazz',      icon: '🎷', label: 'Jazz' },
  { id: 'hip-hop',   icon: '🎧', label: 'Hip-Hop' },
  { id: 'electronic',icon: '🎛', label: 'EDM' },
  { id: 'r&b',       icon: '🎶', label: 'R&B' },
]

const MOODS = ['Happy', 'Energetic', 'Calm', 'Epic', 'Romantic', 'Dark']

function EqBars() {
  const anims = useRef(Array.from({ length: 8 }, () => new Animated.Value(0.3))).current
  useEffect(() => {
    anims.forEach((a, i) => {
      const animate = () => Animated.sequence([
        Animated.timing(a, { toValue: 0.3 + Math.random() * 0.7, duration: 300 + i * 50, useNativeDriver: true }),
        Animated.timing(a, { toValue: 0.2, duration: 400, useNativeDriver: true }),
      ]).start(() => animate())
      setTimeout(animate, i * 80)
    })
  }, [])
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 36, marginTop: 16 }}>
      {anims.map((a, i) => (
        <Animated.View key={i} style={{
          width: 4, height: 36, backgroundColor: i % 2 === 0 ? colors.purple.DEFAULT : colors.cyan.DEFAULT,
          borderRadius: 2, transform: [{ scaleY: a }], transformOrigin: 'bottom',
        }} />
      ))}
    </View>
  )
}

export default function StudioScreen() {
  const [step, setStep] = useState<Step>('record')
  const [isRecording, setIsRecording] = useState(false)
  const [duration, setDuration] = useState(0)
  const [selectedGenre, setSelectedGenre] = useState('pop')
  const [selectedMoods, setSelectedMoods] = useState<string[]>(['Happy'])
  const [progress, setProgress] = useState(0)
  const [recording, setRecording] = useState<Audio.Recording | null>(null)

  const pulseAnim = useRef(new Animated.Value(1)).current
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (isRecording) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.15, duration: 600, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        ])
      ).start()
    } else {
      pulseAnim.setValue(1)
    }
  }, [isRecording])

  async function startRecording() {
    try {
      const { granted } = await Audio.requestPermissionsAsync()
      if (!granted) {
        Alert.alert('Permission Required', 'Please allow microphone access in Settings.')
        return
      }
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true })
      const { recording: rec } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      )
      setRecording(rec)
      setIsRecording(true)
      timerRef.current = setInterval(() => setDuration(d => d + 1), 1000)
    } catch {
      Alert.alert('Error', 'Could not start recording')
    }
  }

  async function stopRecording() {
    if (!recording) return
    clearInterval(timerRef.current!)
    setIsRecording(false)
    await recording.stopAndUnloadAsync()
    setStep('style')
  }

  async function generate() {
    setStep('generating')
    setProgress(0)
    progressRef.current = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(progressRef.current!)
          setTimeout(() => setStep('preview'), 500)
          return 100
        }
        return p + (Math.random() * 4)
      })
    }, 200)
  }

  function formatTime(s: number) {
    return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`
  }

  function toggleMood(m: string) {
    setSelectedMoods(prev =>
      prev.includes(m) ? prev.filter(x => x !== m) : prev.length < 3 ? [...prev, m] : prev
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Studio</Text>
          <View style={styles.stepIndicator}>
            {['Record', 'Style', 'Generate', 'Preview'].map((s, i) => (
              <View key={s} style={[styles.stepDot,
                { backgroundColor: step === ['record','style','generating','preview'][i]
                    ? colors.gold.DEFAULT
                    : ['record','style','generating','preview'].indexOf(step) > i
                      ? colors.gold.dim : 'rgba(255,255,255,0.1)' }
              ]} />
            ))}
          </View>
        </View>

        {/* STEP: RECORD */}
        {step === 'record' && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Record Your Sound</Text>
            <Text style={styles.stepSubtitle}>
              Hum a melody, sing, clap, or play any instrument
            </Text>

            <View style={styles.micContainer}>
              <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                <TouchableOpacity
                  onPress={isRecording ? stopRecording : startRecording}
                  activeOpacity={0.9}
                >
                  <LinearGradient
                    colors={isRecording
                      ? ['#EF4444', '#DC2626']
                      : [colors.gold.DEFAULT, colors.gold.mid]}
                    style={styles.micButton}
                  >
                    <Text style={styles.micIcon}>{isRecording ? '⏹' : '🎙'}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>
              {isRecording && (
                <>
                  <Animated.View style={[styles.pulseRing, { borderColor: 'rgba(239,68,68,0.5)' }]} />
                  <Animated.View style={[styles.pulseRing, { width: 160, height: 160, borderColor: 'rgba(239,68,68,0.25)' }]} />
                </>
              )}
            </View>

            <Text style={[styles.timer, { color: isRecording ? '#EF4444' : colors.text.muted }]}>
              {formatTime(duration)}
            </Text>
            <Text style={styles.hint}>
              {isRecording ? 'Tap to stop recording' : 'Tap microphone to start'}
            </Text>

            {isRecording && <EqBars />}
          </View>
        )}

        {/* STEP: STYLE */}
        {step === 'style' && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Choose Your Style</Text>

            <Text style={styles.sectionLabel}>GENRE</Text>
            <View style={styles.genreGrid}>
              {GENRES.map(g => (
                <TouchableOpacity
                  key={g.id}
                  style={[styles.genreChip, selectedGenre === g.id && styles.genreChipActive]}
                  onPress={() => setSelectedGenre(g.id)}
                >
                  <Text style={styles.genreChipIcon}>{g.icon}</Text>
                  <Text style={[styles.genreChipLabel, selectedGenre === g.id && { color: colors.gold.DEFAULT }]}>
                    {g.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionLabel}>MOOD (UP TO 3)</Text>
            <View style={styles.moodGrid}>
              {MOODS.map(m => (
                <TouchableOpacity
                  key={m}
                  style={[styles.moodChip, selectedMoods.includes(m) && styles.moodChipActive]}
                  onPress={() => toggleMood(m)}
                >
                  <Text style={[styles.moodLabel, selectedMoods.includes(m) && { color: colors.purple.neon }]}>
                    {m}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.backBtn} onPress={() => setStep('record')}>
                <Text style={styles.backBtnText}>← Back</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.generateBtn} onPress={generate} activeOpacity={0.85}>
                <LinearGradient
                  colors={[colors.gold.DEFAULT, colors.gold.mid]}
                  style={styles.generateBtnGradient}
                >
                  <Text style={styles.generateBtnText}>✨ Generate Music</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* STEP: GENERATING */}
        {step === 'generating' && (
          <View style={[styles.stepContent, { alignItems: 'center', paddingTop: 40 }]}>
            <Text style={styles.stepTitle}>Creating Your Track</Text>
            <Text style={styles.stepSubtitle}>
              AI is composing your {selectedGenre} track...
            </Text>

            <View style={styles.generatingOrb}>
              <LinearGradient
                colors={[colors.purple.DEFAULT, colors.cyan.DEFAULT]}
                style={styles.generatingOrbGradient}
              >
                <Text style={{ fontSize: 40 }}>✨</Text>
              </LinearGradient>
            </View>

            {/* Progress bar */}
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progress}%` as any }]} />
            </View>
            <Text style={styles.progressPercent}>{Math.round(progress)}%</Text>

            <Text style={styles.generatingStatus}>
              {progress < 30 ? 'Analyzing your recording...'
                : progress < 60 ? 'Composing melody & harmony...'
                : progress < 85 ? 'Mixing & mastering...'
                : 'Almost done...'}
            </Text>

            <EqBars />
          </View>
        )}

        {/* STEP: PREVIEW */}
        {step === 'preview' && (
          <View style={styles.stepContent}>
            <View style={styles.successHeader}>
              <Text style={styles.successEmoji}>🎉</Text>
              <Text style={styles.stepTitle}>Your Track is Ready!</Text>
              <Text style={styles.stepSubtitle}>{selectedGenre} · {selectedMoods.join(', ')}</Text>
            </View>

            {/* Player card */}
            <View style={styles.playerCard}>
              <View style={styles.playerCover}>
                <LinearGradient colors={[colors.purple.DEFAULT, colors.cyan.DEFAULT]} style={styles.playerCoverGradient}>
                  <Text style={{ fontSize: 32 }}>🎵</Text>
                </LinearGradient>
              </View>
              <View style={styles.playerInfo}>
                <Text style={styles.playerTitle}>My New Track</Text>
                <Text style={styles.playerMeta}>3:24 · 120 BPM · C Major</Text>
              </View>
              <TouchableOpacity style={styles.playBtn}>
                <LinearGradient colors={[colors.gold.DEFAULT, colors.gold.mid]} style={styles.playBtnGradient}>
                  <Text style={styles.playBtnIcon}>▶</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* Action buttons */}
            <TouchableOpacity style={styles.downloadBtn} activeOpacity={0.85}>
              <View style={styles.downloadBtnInner}>
                <Text style={styles.downloadBtnText}>⬇ Download MP3</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.distributeBtn} activeOpacity={0.85}>
              <LinearGradient colors={[colors.gold.DEFAULT, colors.gold.mid]} style={styles.distributeBtnGradient}>
                <Text style={styles.distributeBtnText}>🌍 Distribute to Platforms</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.againBtn}
              onPress={() => { setStep('record'); setDuration(0); setProgress(0) }}
            >
              <Text style={styles.againBtnText}>🎙 Record Another Track</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg.deep },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff' },
  stepIndicator: { flexDirection: 'row', gap: 6 },
  stepDot: { width: 8, height: 8, borderRadius: 4 },
  stepContent: { padding: spacing.md, paddingTop: spacing.xl },
  stepTitle: { fontSize: 24, fontWeight: '800', color: '#fff', textAlign: 'center', marginBottom: 8 },
  stepSubtitle: { fontSize: 14, color: colors.text.secondary, textAlign: 'center', marginBottom: spacing.xl },
  micContainer: { alignItems: 'center', justifyContent: 'center', height: 160, marginBottom: spacing.md },
  micButton: { width: 120, height: 120, borderRadius: 60, alignItems: 'center', justifyContent: 'center' },
  micIcon: { fontSize: 48 },
  pulseRing: {
    position: 'absolute', width: 140, height: 140, borderRadius: 70,
    borderWidth: 2, borderColor: 'rgba(239,68,68,0.4)',
  },
  timer: { fontSize: 36, fontWeight: '700', textAlign: 'center', fontVariant: ['tabular-nums'], marginBottom: 8 },
  hint: { fontSize: 13, color: colors.text.muted, textAlign: 'center' },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: colors.text.muted, letterSpacing: 1.5, marginBottom: 10, marginTop: spacing.md },
  genreGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.md },
  genreChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: radius.full, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: colors.bg.surface,
  },
  genreChipActive: { borderColor: colors.gold.DEFAULT, backgroundColor: 'rgba(240,192,64,0.12)' },
  genreChipIcon: { fontSize: 16 },
  genreChipLabel: { fontSize: 13, fontWeight: '600', color: colors.text.secondary },
  moodGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.xl },
  moodChip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: radius.full,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: colors.bg.surface,
  },
  moodChipActive: { borderColor: colors.purple.DEFAULT, backgroundColor: 'rgba(139,92,246,0.15)' },
  moodLabel: { fontSize: 13, fontWeight: '600', color: colors.text.secondary },
  buttonRow: { flexDirection: 'row', gap: 12, marginTop: spacing.md },
  backBtn: {
    flex: 1, borderWidth: 1, borderColor: 'rgba(240,192,64,0.3)',
    paddingVertical: 16, borderRadius: radius.lg, alignItems: 'center',
  },
  backBtnText: { fontWeight: '700', color: colors.gold.DEFAULT },
  generateBtn: { flex: 2, borderRadius: radius.lg, overflow: 'hidden' },
  generateBtnGradient: { paddingVertical: 16, alignItems: 'center' },
  generateBtnText: { fontWeight: '800', color: colors.bg.deep, fontSize: 15 },
  generatingOrb: { width: 120, height: 120, borderRadius: 60, overflow: 'hidden', marginBottom: spacing.xl },
  generatingOrbGradient: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  progressTrack: { width: '100%', height: 6, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 3, marginBottom: 8 },
  progressFill: { height: '100%', backgroundColor: colors.purple.DEFAULT, borderRadius: 3 },
  progressPercent: { fontSize: 20, fontWeight: '700', color: colors.purple.neon, marginBottom: 8 },
  generatingStatus: { fontSize: 13, color: colors.text.secondary, textAlign: 'center' },
  successHeader: { alignItems: 'center', marginBottom: spacing.lg },
  successEmoji: { fontSize: 48, marginBottom: 8 },
  playerCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: colors.bg.surface,
    borderRadius: radius.xl, padding: spacing.md,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
    marginBottom: spacing.md,
  },
  playerCover: { width: 60, height: 60, borderRadius: 14, overflow: 'hidden' },
  playerCoverGradient: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  playerInfo: { flex: 1 },
  playerTitle: { fontWeight: '700', color: '#fff', fontSize: 15 },
  playerMeta: { fontSize: 12, color: colors.text.muted, marginTop: 3 },
  playBtn: { width: 44, height: 44, borderRadius: 22, overflow: 'hidden' },
  playBtnGradient: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  playBtnIcon: { fontSize: 18, color: colors.bg.deep, fontWeight: 'bold' },
  downloadBtn: {
    borderWidth: 1, borderColor: 'rgba(139,92,246,0.4)',
    borderRadius: radius.lg, marginBottom: 10,
  },
  downloadBtnInner: { paddingVertical: 16, alignItems: 'center' },
  downloadBtnText: { fontWeight: '700', color: colors.purple.neon, fontSize: 15 },
  distributeBtn: { borderRadius: radius.lg, overflow: 'hidden', marginBottom: 10 },
  distributeBtnGradient: { paddingVertical: 16, alignItems: 'center' },
  distributeBtnText: { fontWeight: '800', color: colors.bg.deep, fontSize: 15 },
  againBtn: { paddingVertical: 14, alignItems: 'center' },
  againBtnText: { fontWeight: '600', color: colors.text.secondary },
})
