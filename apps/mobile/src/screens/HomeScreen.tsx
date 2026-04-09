import React, { useRef, useEffect } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Animated, Dimensions,
} from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import { colors, spacing, radius } from '../theme'

const { width } = Dimensions.get('window')

const NOTES = ['♩', '♪', '♫', '♬', '𝄞']

function FloatingNote({ symbol, delay }: { symbol: string; delay: number }) {
  const translateY = useRef(new Animated.Value(200)).current
  const opacity = useRef(new Animated.Value(0)).current
  const left = Math.random() * (width - 30)

  useEffect(() => {
    const animate = () => {
      translateY.setValue(200 + Math.random() * 100)
      opacity.setValue(0)
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: -60,
          duration: 5000 + Math.random() * 3000,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(opacity, { toValue: 0.3, duration: 800, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0, duration: 1200, delay: 2000, useNativeDriver: true }),
        ]),
      ]).start(() => animate())
    }
    const timeout = setTimeout(animate, delay)
    return () => clearTimeout(timeout)
  }, [])

  return (
    <Animated.Text
      style={[styles.floatingNote, { left, transform: [{ translateY }], opacity }]}
    >
      {symbol}
    </Animated.Text>
  )
}

const stats = [
  { value: '2M+',  label: 'Tracks Made' },
  { value: '500K', label: 'Creators' },
  { value: '150+', label: 'Platforms' },
]

const genres = [
  { icon: '🎤', name: 'Pop' },
  { icon: '🎸', name: 'Rock' },
  { icon: '🎷', name: 'Jazz' },
  { icon: '🎛', name: 'EDM' },
  { icon: '🎻', name: 'Classical' },
  { icon: '🎶', name: 'R&B' },
]

export default function HomeScreen() {
  const navigation = useNavigation<any>()
  const pulseAnim = useRef(new Animated.Value(1)).current

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 1500, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
      ])
    ).start()
  }, [])

  return (
    <View style={styles.container}>
      {/* Floating notes */}
      {NOTES.map((n, i) => (
        <FloatingNote key={i} symbol={n} delay={i * 800} />
      ))}

      <ScrollView showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={['#1A0A2E', '#050508', '#050508']}
          style={styles.hero}
        >
          <SafeAreaView>
            {/* Logo */}
            <View style={styles.logoRow}>
              <View style={styles.logoIcon}>
                <Text style={styles.logoSymbol}>♪</Text>
              </View>
              <Text style={styles.logoText}>
                Musical<Text style={styles.logoGold}>Vibe</Text>
              </Text>
            </View>

            {/* Headline */}
            <View style={styles.heroContent}>
              <View style={styles.badge}>
                <View style={styles.badgeDot} />
                <Text style={styles.badgeText}>AI Music Generation</Text>
              </View>

              <Text style={styles.heroTitle}>
                Turn Your Voice Into{' '}
                <Text style={styles.heroGold}>Commercial Music</Text>
              </Text>

              <Text style={styles.heroSubtitle}>
                Record, generate, and distribute to Spotify, Apple Music & 150+ platforms
              </Text>

              {/* Stats row */}
              <View style={styles.statsRow}>
                {stats.map(s => (
                  <View key={s.label} style={styles.stat}>
                    <Text style={styles.statValue}>{s.value}</Text>
                    <Text style={styles.statLabel}>{s.label}</Text>
                  </View>
                ))}
              </View>

              {/* CTA */}
              <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                <TouchableOpacity
                  style={styles.ctaButton}
                  onPress={() => navigation.navigate('Studio')}
                  activeOpacity={0.85}
                >
                  <LinearGradient
                    colors={[colors.gold.DEFAULT, colors.gold.mid]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.ctaGradient}
                  >
                    <Text style={styles.ctaIcon}>🎙</Text>
                    <Text style={styles.ctaText}>Start Recording Free</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>
            </View>
          </SafeAreaView>
        </LinearGradient>

        {/* Genres */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Create in Any <Text style={styles.goldText}>Genre</Text>
          </Text>
          <View style={styles.genreGrid}>
            {genres.map(g => (
              <TouchableOpacity
                key={g.name}
                style={styles.genreCard}
                onPress={() => navigation.navigate('Studio')}
                activeOpacity={0.8}
              >
                <Text style={styles.genreIcon}>{g.icon}</Text>
                <Text style={styles.genreName}>{g.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* How it works */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            How It <Text style={styles.purpleText}>Works</Text>
          </Text>
          {[
            { n: '01', icon: '🎙', title: 'Record',    desc: 'Hum, sing, or play any instrument' },
            { n: '02', icon: '✨', title: 'Generate',  desc: 'AI creates your commercial track' },
            { n: '03', icon: '🌍', title: 'Distribute', desc: 'Go live on 150+ platforms' },
          ].map((step, i) => (
            <View key={i} style={styles.stepCard}>
              <View style={styles.stepNum}>
                <Text style={styles.stepNumText}>{step.n}</Text>
              </View>
              <Text style={styles.stepIcon}>{step.icon}</Text>
              <View style={styles.stepInfo}>
                <Text style={styles.stepTitle}>{step.title}</Text>
                <Text style={styles.stepDesc}>{step.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Upgrade CTA */}
        <View style={[styles.section, { paddingBottom: 40 }]}>
          <TouchableOpacity
            style={styles.upgradeBanner}
            onPress={() => navigation.navigate('Plans')}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={['#4A1A8A', '#1A0A2E']}
              style={styles.upgradeBannerGradient}
            >
              <Text style={styles.upgradeTitle}>🚀 Unlock Full Power</Text>
              <Text style={styles.upgradeDesc}>Distribute to all platforms & earn royalties</Text>
              <View style={styles.upgradeBtn}>
                <Text style={styles.upgradeBtnText}>View Plans →</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg.deep },
  floatingNote: {
    position: 'absolute', fontSize: 18,
    color: colors.gold.DEFAULT, zIndex: 0, pointerEvents: 'none',
  },
  hero: { paddingBottom: 32 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: spacing.md, paddingTop: spacing.md },
  logoIcon: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: colors.gold.DEFAULT,
    alignItems: 'center', justifyContent: 'center',
  },
  logoSymbol: { fontSize: 18, color: colors.bg.deep, fontWeight: 'bold' },
  logoText: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  logoGold: { color: colors.gold.DEFAULT },
  heroContent: { paddingHorizontal: spacing.md, paddingTop: spacing.lg },
  badge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(139,92,246,0.2)',
    borderWidth: 1, borderColor: 'rgba(139,92,246,0.3)',
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: radius.full, alignSelf: 'flex-start', marginBottom: 16,
  },
  badgeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.purple.neon },
  badgeText: { fontSize: 11, color: colors.purple.neon, fontWeight: '600' },
  heroTitle: { fontSize: 32, fontWeight: '800', color: '#fff', lineHeight: 42, marginBottom: 12 },
  heroGold: { color: colors.gold.DEFAULT },
  heroSubtitle: { fontSize: 15, color: colors.text.secondary, lineHeight: 22, marginBottom: 24 },
  statsRow: { flexDirection: 'row', gap: spacing.lg, marginBottom: 28 },
  stat: { alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '800', color: colors.gold.DEFAULT },
  statLabel: { fontSize: 10, color: colors.text.muted, marginTop: 2 },
  ctaButton: { borderRadius: radius.lg, overflow: 'hidden', marginBottom: 8 },
  ctaGradient: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 18, paddingHorizontal: 24,
  },
  ctaIcon: { fontSize: 20 },
  ctaText: { fontSize: 17, fontWeight: '700', color: colors.bg.deep },
  section: { padding: spacing.md, paddingTop: spacing.xl },
  sectionTitle: { fontSize: 24, fontWeight: '800', color: '#fff', marginBottom: spacing.md },
  goldText: { color: colors.gold.DEFAULT },
  purpleText: { color: colors.purple.neon },
  genreGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  genreCard: {
    width: (width - spacing.md * 2 - 10 * 2) / 3,
    backgroundColor: colors.bg.surface,
    borderRadius: radius.lg,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', paddingVertical: 16,
  },
  genreIcon: { fontSize: 26, marginBottom: 6 },
  genreName: { fontSize: 12, fontWeight: '600', color: '#fff' },
  stepCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: colors.bg.surface,
    borderRadius: radius.lg, padding: spacing.md,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
    marginBottom: 10,
  },
  stepNum: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: 'rgba(240,192,64,0.15)',
    borderWidth: 1, borderColor: 'rgba(240,192,64,0.3)',
    alignItems: 'center', justifyContent: 'center',
  },
  stepNumText: { fontSize: 11, fontWeight: '700', color: colors.gold.DEFAULT },
  stepIcon: { fontSize: 24 },
  stepInfo: { flex: 1 },
  stepTitle: { fontSize: 14, fontWeight: '700', color: '#fff' },
  stepDesc: { fontSize: 12, color: colors.text.muted, marginTop: 2 },
  upgradeBanner: { borderRadius: radius.xl, overflow: 'hidden' },
  upgradeBannerGradient: {
    padding: spacing.lg,
    borderWidth: 1, borderColor: 'rgba(139,92,246,0.3)',
    borderRadius: radius.xl,
  },
  upgradeTitle: { fontSize: 18, fontWeight: '800', color: '#fff', marginBottom: 4 },
  upgradeDesc: { fontSize: 13, color: colors.text.secondary, marginBottom: 16 },
  upgradeBtn: {
    backgroundColor: colors.gold.DEFAULT,
    paddingHorizontal: 20, paddingVertical: 10,
    borderRadius: radius.lg, alignSelf: 'flex-start',
  },
  upgradeBtnText: { fontWeight: '700', color: colors.bg.deep, fontSize: 13 },
})
