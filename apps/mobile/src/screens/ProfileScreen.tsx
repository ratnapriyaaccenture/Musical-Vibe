import React from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import { colors, spacing, radius } from '../theme'

const menuItems = [
  { icon: '★', label: 'Upgrade Plan',       sub: 'Unlock more tracks & distribution', to: 'Plans' },
  { icon: '🌍', label: 'My Distributions',  sub: 'Tracks live on streaming platforms', to: null },
  { icon: '📊', label: 'Analytics',          sub: 'Streams, revenue & chart positions', to: null },
  { icon: '⬇', label: 'Download History',   sub: 'Your downloaded tracks', to: null },
  { icon: '🔔', label: 'Notifications',      sub: 'Track when music goes live', to: null },
  { icon: '⚙', label: 'Account Settings',   sub: 'Email, password, profile', to: null },
  { icon: '?',  label: 'Help & Support',     sub: 'FAQs and contact support', to: null },
]

export default function ProfileScreen() {
  const navigation = useNavigation<any>()

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header with avatar */}
        <LinearGradient colors={['#1A0A2E', '#050508']} style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>JS</Text>
          </View>
          <Text style={styles.displayName}>Jay Smith</Text>
          <Text style={styles.email}>jay@example.com</Text>
          <View style={styles.planBadge}>
            <Text style={styles.planBadgeText}>★ Free Plan</Text>
          </View>
        </LinearGradient>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { value: '12', label: 'Tracks' },
            { value: '3.2K', label: 'Streams' },
            { value: '$8.40', label: 'Earned' },
          ].map(s => (
            <View key={s.label} style={styles.statItem}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Upgrade banner */}
        <TouchableOpacity
          style={styles.upgradeBanner}
          onPress={() => navigation.navigate('Plans')}
          activeOpacity={0.9}
        >
          <LinearGradient colors={[colors.gold.dim, '#4A1A8A']} style={styles.upgradeBannerGradient}>
            <Text style={styles.upgradeTitle}>🚀 Upgrade to Pro</Text>
            <Text style={styles.upgradeSub}>60 tracks/month · FLAC quality · Priority generation</Text>
            <Text style={styles.upgradeArrow}>→</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Menu */}
        <View style={styles.menu}>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.label}
              style={styles.menuItem}
              onPress={() => item.to && navigation.navigate(item.to)}
              activeOpacity={0.7}
            >
              <View style={styles.menuIcon}>
                <Text style={{ fontSize: 18 }}>{item.icon}</Text>
              </View>
              <View style={styles.menuInfo}>
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Text style={styles.menuSub}>{item.sub}</Text>
              </View>
              <Text style={styles.menuArrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Sign out */}
        <TouchableOpacity style={styles.signOutBtn}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg.deep },
  profileHeader: { alignItems: 'center', paddingVertical: 32, paddingHorizontal: spacing.md },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: colors.purple.mid,
    borderWidth: 3, borderColor: colors.gold.DEFAULT,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  avatarText: { fontSize: 28, fontWeight: '800', color: '#fff' },
  displayName: { fontSize: 22, fontWeight: '800', color: '#fff', marginBottom: 4 },
  email: { fontSize: 13, color: colors.text.muted, marginBottom: 10 },
  planBadge: {
    backgroundColor: 'rgba(240,192,64,0.15)', borderWidth: 1, borderColor: 'rgba(240,192,64,0.3)',
    paddingHorizontal: 14, paddingVertical: 5, borderRadius: radius.full,
  },
  planBadgeText: { fontSize: 12, fontWeight: '700', color: colors.gold.DEFAULT },
  statsRow: {
    flexDirection: 'row', justifyContent: 'space-around',
    paddingVertical: spacing.md, marginHorizontal: spacing.md,
    backgroundColor: colors.bg.surface, borderRadius: radius.xl,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
    marginBottom: spacing.md,
  },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: 22, fontWeight: '800', color: colors.gold.DEFAULT },
  statLabel: { fontSize: 11, color: colors.text.muted, marginTop: 2 },
  upgradeBanner: { marginHorizontal: spacing.md, marginBottom: spacing.md, borderRadius: radius.xl, overflow: 'hidden' },
  upgradeBannerGradient: {
    flexDirection: 'row', alignItems: 'center', padding: spacing.md,
    borderWidth: 1, borderColor: 'rgba(240,192,64,0.2)', borderRadius: radius.xl,
  },
  upgradeTitle: { fontWeight: '800', color: '#fff', fontSize: 14, flex: 1 },
  upgradeSub: { fontSize: 11, color: colors.text.secondary, flex: 2 },
  upgradeArrow: { fontSize: 18, color: colors.gold.DEFAULT },
  menu: { marginHorizontal: spacing.md, gap: 2 },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: colors.bg.surface, borderRadius: radius.lg, padding: spacing.md,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)',
  },
  menuIcon: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center', justifyContent: 'center',
  },
  menuInfo: { flex: 1 },
  menuLabel: { fontWeight: '600', color: '#fff', fontSize: 14 },
  menuSub: { fontSize: 11, color: colors.text.muted, marginTop: 2 },
  menuArrow: { fontSize: 18, color: colors.text.muted },
  signOutBtn: { margin: spacing.md, marginTop: spacing.lg, paddingVertical: 16, alignItems: 'center' },
  signOutText: { color: '#EF4444', fontWeight: '600', fontSize: 15 },
})
