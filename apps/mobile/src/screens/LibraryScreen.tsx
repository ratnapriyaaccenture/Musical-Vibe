import React from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import { colors, spacing, radius } from '../theme'

const MOCK_TRACKS = [
  { id: '1', title: 'Midnight Groove', genre: 'Electronic', bpm: 128, status: 'ready',  duration: '3:24', streams: 1420 },
  { id: '2', title: 'Summer Haze',     genre: 'Pop',        bpm: 108, status: 'ready',  duration: '2:58', streams: 890  },
  { id: '3', title: 'City Lights',     genre: 'R&B',        bpm: 95,  status: 'ready',  duration: '4:12', streams: 356  },
  { id: '4', title: 'New Track',       genre: 'Jazz',       bpm: 0,   status: 'generating', duration: '--', streams: 0 },
]

export default function LibraryScreen() {
  const navigation = useNavigation<any>()

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Library</Text>
          <Text style={styles.headerSub}>{MOCK_TRACKS.length} tracks</Text>
        </View>

        {/* Stats banner */}
        <View style={styles.statsBanner}>
          <LinearGradient colors={['#1A0A2E', '#0A0A0F']} style={styles.statsBannerGradient}>
            {[
              { icon: '▶', label: 'Total Streams', value: '2,666' },
              { icon: '⬇', label: 'Downloads',     value: '124' },
              { icon: '💰', label: 'Revenue',       value: '$14.20' },
            ].map(s => (
              <View key={s.label} style={styles.statItem}>
                <Text style={styles.statIcon}>{s.icon}</Text>
                <Text style={styles.statValue}>{s.value}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
            ))}
          </LinearGradient>
        </View>

        {/* Track list */}
        <View style={styles.trackList}>
          {MOCK_TRACKS.map((track) => (
            <View key={track.id} style={styles.trackCard}>
              <View style={styles.trackCover}>
                <LinearGradient
                  colors={track.status === 'ready'
                    ? [colors.purple.DEFAULT, colors.cyan.DEFAULT]
                    : [colors.bg.elevated, colors.bg.surface]}
                  style={styles.trackCoverGradient}
                >
                  <Text style={{ fontSize: 22 }}>🎵</Text>
                </LinearGradient>
              </View>

              <View style={styles.trackInfo}>
                <Text style={styles.trackTitle}>{track.title}</Text>
                <Text style={styles.trackMeta}>
                  {track.genre}{track.bpm > 0 ? ` · ${track.bpm} BPM` : ''} · {track.duration}
                </Text>
                {track.streams > 0 && (
                  <Text style={styles.trackStreams}>{track.streams.toLocaleString()} streams</Text>
                )}
              </View>

              <View style={styles.trackRight}>
                <View style={[styles.statusBadge, { backgroundColor:
                  track.status === 'ready' ? 'rgba(16,185,129,0.2)' : 'rgba(139,92,246,0.2)'
                }]}>
                  <Text style={[styles.statusText, { color:
                    track.status === 'ready' ? '#10B981' : colors.purple.neon
                  }]}>
                    {track.status === 'ready' ? 'Ready' : '...'}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={styles.newTrackBtn}
          onPress={() => navigation.navigate('Studio')}
          activeOpacity={0.85}
        >
          <LinearGradient colors={[colors.gold.DEFAULT, colors.gold.mid]} style={styles.newTrackBtnGradient}>
            <Text style={styles.newTrackBtnText}>🎙 Create New Track</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg.deep },
  header: { paddingHorizontal: spacing.md, paddingTop: spacing.md, paddingBottom: spacing.sm },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: 13, color: colors.text.muted, marginTop: 2 },
  statsBanner: { marginHorizontal: spacing.md, marginBottom: spacing.md, borderRadius: radius.xl, overflow: 'hidden' },
  statsBannerGradient: {
    flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 20,
    borderWidth: 1, borderColor: 'rgba(139,92,246,0.2)', borderRadius: radius.xl,
  },
  statItem: { alignItems: 'center', gap: 3 },
  statIcon: { fontSize: 18 },
  statValue: { fontSize: 18, fontWeight: '800', color: colors.gold.DEFAULT },
  statLabel: { fontSize: 10, color: colors.text.muted },
  trackList: { paddingHorizontal: spacing.md, gap: 10 },
  trackCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: colors.bg.surface, borderRadius: radius.lg, padding: spacing.md,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  trackCover: { width: 52, height: 52, borderRadius: 12, overflow: 'hidden', flexShrink: 0 },
  trackCoverGradient: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  trackInfo: { flex: 1 },
  trackTitle: { fontWeight: '700', color: '#fff', fontSize: 14, marginBottom: 2 },
  trackMeta: { fontSize: 12, color: colors.text.muted },
  trackStreams: { fontSize: 11, color: colors.cyan.DEFAULT, marginTop: 2 },
  trackRight: { alignItems: 'flex-end', gap: 6 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.full },
  statusText: { fontSize: 11, fontWeight: '700' },
  newTrackBtn: { margin: spacing.md, marginTop: spacing.lg, borderRadius: radius.lg, overflow: 'hidden' },
  newTrackBtnGradient: { paddingVertical: 18, alignItems: 'center' },
  newTrackBtnText: { fontWeight: '800', color: colors.bg.deep, fontSize: 15 },
})
