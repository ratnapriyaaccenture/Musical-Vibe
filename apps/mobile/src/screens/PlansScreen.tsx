import React, { useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import { colors, spacing, radius } from '../theme'

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    period: 'forever',
    features: ['3 tracks/month', 'MP3 downloads', 'Basic analytics'],
    popular: false,
  },
  {
    id: 'creator',
    name: 'Creator',
    price: '$9.99',
    period: '/month',
    features: ['15 tracks/month', '2 distribution slots', '10 GB storage'],
    popular: false,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$29.99',
    period: '/month',
    features: ['60 tracks/month', '10 distribution slots', 'FLAC + WAV downloads', 'Priority generation'],
    popular: true,
  },
  {
    id: 'label',
    name: 'Label',
    price: '$99.99',
    period: '/month',
    features: ['Unlimited tracks', 'Unlimited distribution', 'API access', 'Dedicated support'],
    popular: false,
  },
]

export default function PlansScreen() {
  const navigation = useNavigation()
  const [selected, setSelected] = useState('pro')

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Choose a Plan</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing.md }}>
        <Text style={styles.subtitle}>Start free. Upgrade when you're ready to go global.</Text>

        {PLANS.map(plan => (
          <TouchableOpacity
            key={plan.id}
            style={[styles.planCard, selected === plan.id && styles.planCardSelected]}
            onPress={() => setSelected(plan.id)}
            activeOpacity={0.9}
          >
            {plan.popular && (
              <View style={styles.popularBadge}>
                <Text style={styles.popularBadgeText}>✦ Most Popular</Text>
              </View>
            )}

            <View style={styles.planHeader}>
              <View>
                <Text style={styles.planName}>{plan.name}</Text>
                <View style={styles.planPriceRow}>
                  <Text style={[styles.planPrice, selected === plan.id && { color: colors.gold.DEFAULT }]}>
                    {plan.price}
                  </Text>
                  <Text style={styles.planPeriod}>{plan.period}</Text>
                </View>
              </View>
              <View style={[styles.radio, selected === plan.id && styles.radioSelected]}>
                {selected === plan.id && <View style={styles.radioDot} />}
              </View>
            </View>

            <View style={styles.featureList}>
              {plan.features.map(f => (
                <View key={f} style={styles.featureItem}>
                  <Text style={styles.featureCheck}>✓</Text>
                  <Text style={styles.featureText}>{f}</Text>
                </View>
              ))}
            </View>
          </TouchableOpacity>
        ))}

        <TouchableOpacity style={styles.subscribeBtn} activeOpacity={0.85}>
          <LinearGradient colors={[colors.gold.DEFAULT, colors.gold.mid]} style={styles.subscribeBtnGradient}>
            <Text style={styles.subscribeBtnText}>
              {selected === 'free' ? 'Start Free' : `Subscribe to ${PLANS.find(p => p.id === selected)?.name}`}
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        <Text style={styles.disclaimer}>
          Cancel anytime. Billed monthly. Secure payment via Stripe.
        </Text>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg.deep },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.bg.surface, alignItems: 'center', justifyContent: 'center' },
  backBtnText: { fontSize: 18, color: '#fff' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#fff' },
  subtitle: { fontSize: 14, color: colors.text.secondary, marginBottom: spacing.lg },
  planCard: {
    backgroundColor: colors.bg.surface, borderRadius: radius.xl, padding: spacing.md,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', marginBottom: 12,
  },
  planCardSelected: { borderColor: colors.gold.DEFAULT, backgroundColor: 'rgba(240,192,64,0.05)' },
  popularBadge: {
    backgroundColor: colors.gold.DEFAULT, paddingHorizontal: 12, paddingVertical: 4,
    borderRadius: radius.full, alignSelf: 'flex-start', marginBottom: 8,
  },
  popularBadgeText: { fontSize: 11, fontWeight: '700', color: colors.bg.deep },
  planHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  planName: { fontSize: 18, fontWeight: '800', color: '#fff', marginBottom: 4 },
  planPriceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  planPrice: { fontSize: 26, fontWeight: '800', color: '#fff' },
  planPeriod: { fontSize: 13, color: colors.text.muted },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  radioSelected: { borderColor: colors.gold.DEFAULT },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.gold.DEFAULT },
  featureList: { gap: 6 },
  featureItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  featureCheck: { fontSize: 12, color: colors.gold.DEFAULT, width: 14 },
  featureText: { fontSize: 13, color: colors.text.secondary },
  subscribeBtn: { borderRadius: radius.lg, overflow: 'hidden', marginTop: spacing.md, marginBottom: spacing.sm },
  subscribeBtnGradient: { paddingVertical: 18, alignItems: 'center' },
  subscribeBtnText: { fontSize: 16, fontWeight: '800', color: colors.bg.deep },
  disclaimer: { textAlign: 'center', fontSize: 11, color: colors.text.muted, paddingBottom: 20 },
})
