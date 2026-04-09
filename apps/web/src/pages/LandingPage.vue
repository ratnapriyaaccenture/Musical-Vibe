<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import MusicStickers from '@/components/animations/MusicStickers.vue'
import MvButton from '@/components/ui/MvButton.vue'
import MvCard from '@/components/ui/MvCard.vue'

const router = useRouter()

// Intersection observer for scroll animations
const observed = ref<Set<string>>(new Set())
onMounted(() => {
  const els = document.querySelectorAll('[data-animate]')
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        observed.value.add((e.target as HTMLElement).dataset.animate!)
      }
    })
  }, { threshold: 0.15 })
  els.forEach((el) => io.observe(el))
})

const genres = [
  { icon: '🎤', name: 'Pop',         color: 'from-pink-500 to-rose-600' },
  { icon: '🎸', name: 'Rock',        color: 'from-red-600 to-orange-600' },
  { icon: '🎷', name: 'Jazz',        color: 'from-amber-500 to-yellow-500' },
  { icon: '🎻', name: 'Classical',   color: 'from-purple-600 to-indigo-600' },
  { icon: '🎤', name: 'Hip-Hop',     color: 'from-green-500 to-teal-500' },
  { icon: '🎛',  name: 'Electronic', color: 'from-cyan-500 to-blue-500' },
  { icon: '🎶', name: 'R&B',         color: 'from-violet-600 to-purple-700' },
  { icon: '🪕', name: 'Country',     color: 'from-yellow-600 to-amber-700' },
  { icon: '☁️', name: 'Lo-Fi',       color: 'from-blue-400 to-indigo-500' },
  { icon: '🌊', name: 'Ambient',     color: 'from-teal-500 to-cyan-600' },
]

const features = [
  {
    icon: '🎙',
    title: 'Studio-Grade Recording',
    desc: 'Capture your ideas with crystal-clear audio using our web-based studio or mobile app.',
    color: 'from-mv-purple to-mv-purple-neon',
  },
  {
    icon: '✨',
    title: 'AI Music Generation',
    desc: 'Our AI transforms your recording into a professional commercial track in minutes.',
    color: 'from-mv-gold to-mv-gold-shine',
  },
  {
    icon: '🌍',
    title: 'Global Distribution',
    desc: 'Distribute instantly to Spotify, Apple Music, YouTube Music, and 150+ platforms.',
    color: 'from-mv-cyan to-blue-400',
  },
  {
    icon: '💰',
    title: 'Earn Royalties',
    desc: 'Keep 100% of your earnings. We take zero commission on your streaming revenue.',
    color: 'from-green-500 to-teal-500',
  },
  {
    icon: '📊',
    title: 'Real-Time Analytics',
    desc: 'Track streams, earnings, and chart positions across all platforms in one dashboard.',
    color: 'from-orange-500 to-red-500',
  },
  {
    icon: '⬇',
    title: 'High-Quality Downloads',
    desc: 'Download your tracks in MP3, FLAC, or WAV — perfect for any use case.',
    color: 'from-violet-500 to-purple-600',
  },
]

const platforms = [
  { name: 'Spotify',        color: '#1DB954', symbol: '♫' },
  { name: 'Apple Music',    color: '#FC3C44', symbol: '♪' },
  { name: 'YouTube Music',  color: '#FF0000', symbol: '▶' },
  { name: 'Amazon Music',   color: '#00A8E1', symbol: '♬' },
  { name: 'Tidal',          color: '#00FFFF', symbol: '〜' },
  { name: 'Deezer',         color: '#A238FF', symbol: '≋' },
  { name: 'Pandora',        color: '#3668FF', symbol: '⊕' },
  { name: 'SoundCloud',     color: '#FF5500', symbol: '◉' },
]

const steps = [
  {
    n: '01', icon: '🎙', title: 'Record Your Sound',
    desc: 'Hum a melody, sing a tune, clap a rhythm, or play any instrument. Even just a beat.',
  },
  {
    n: '02', icon: '✨', title: 'AI Does the Magic',
    desc: 'Choose your genre, mood, and style. Our AI generates a full commercial track in minutes.',
  },
  {
    n: '03', icon: '🌍', title: 'Distribute & Earn',
    desc: 'One click distributes your music to every major streaming platform worldwide.',
  },
]

const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'Independent Artist',
    avatar: '🎤',
    quote: 'I hummed a melody in the shower, recorded it on MusicalVibe, and within 20 minutes had a full pop track. It\'s now on Spotify with 50K streams!',
    stars: 5,
  },
  {
    name: 'Marcus Williams',
    role: 'Music Producer',
    avatar: '🎛',
    quote: 'The AI understands the emotion behind my recordings. It\'s not just generating music — it\'s capturing the soul of what I\'m trying to express.',
    stars: 5,
  },
  {
    name: 'Priya Sharma',
    role: 'Content Creator',
    avatar: '🎶',
    quote: 'I had zero music production experience. Now I have 15 tracks distributed globally, earning royalties every month. MusicalVibe changed my life.',
    stars: 5,
  },
]

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    highlight: false,
    features: ['3 tracks/month', 'MP3 downloads', 'Basic analytics', 'Community support'],
    cta: 'Start Free',
  },
  {
    name: 'Creator',
    price: '$9.99',
    period: '/month',
    highlight: false,
    features: ['15 tracks/month', '2 distribution slots', '10 GB storage', 'Standard analytics'],
    cta: 'Get Creator',
  },
  {
    name: 'Pro',
    price: '$29.99',
    period: '/month',
    highlight: true,
    badge: 'Most Popular',
    features: ['60 tracks/month', '10 distribution slots', '50 GB storage', 'FLAC + WAV downloads', 'Priority generation', 'Advanced analytics'],
    cta: 'Go Pro',
  },
  {
    name: 'Label',
    price: '$99.99',
    period: '/month',
    highlight: false,
    features: ['Unlimited tracks', 'Unlimited distribution', '500 GB storage', 'All formats', 'API access', 'Dedicated support'],
    cta: 'Go Label',
  },
]

const stats = [
  { value: '2M+',  label: 'Tracks Generated' },
  { value: '500K+', label: 'Active Creators' },
  { value: '150+', label: 'Platforms' },
  { value: '$12M+', label: 'Paid to Artists' },
]
</script>

<template>
  <div class="relative min-h-screen bg-mv-deep">
    <MusicStickers />
    <AppHeader />

    <!-- ─── HERO ─────────────────────────────────────────────── -->
    <section class="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      <!-- Background gradient -->
      <div class="absolute inset-0 bg-gradient-to-br from-mv-deep via-mv-purple-deep to-mv-deep" />
      <div class="absolute inset-0"
        style="background: radial-gradient(ellipse 80% 60% at 50% 40%, rgba(139,92,246,0.15) 0%, transparent 70%);"
      />

      <!-- Animated waveform bars (decorative) -->
      <div class="absolute bottom-32 left-0 right-0 flex items-end justify-center gap-1 opacity-10 overflow-hidden h-32">
        <div
          v-for="i in 60"
          :key="i"
          class="w-1.5 bg-gradient-to-t from-mv-purple to-mv-cyan rounded-full"
          :style="`
            height: ${20 + Math.sin(i * 0.4) * 40 + Math.random() * 30}px;
            animation: waveformPulse ${0.8 + (i % 7) * 0.15}s ease-in-out infinite ${(i % 5) * 0.1}s;
          `"
        />
      </div>

      <div class="section-container relative z-10 text-center py-24">
        <!-- Badge -->
        <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-mv-purple/20 border border-mv-purple/30 text-mv-purple-neon text-sm font-medium mb-8 animate-fade-in-up">
          <span class="w-2 h-2 rounded-full bg-mv-purple-neon animate-pulse" />
          AI-Powered Commercial Music Generation
        </div>

        <!-- Headline -->
        <h1 class="font-display font-bold leading-tight mb-6 animate-fade-in-up"
          style="animation-delay: 0.1s; font-size: clamp(2.5rem, 6vw, 5rem);"
        >
          Transform Your Voice<br />
          Into <span class="text-gold-gradient">Commercial Music</span>
        </h1>

        <!-- Subtext -->
        <p class="text-mv-text-muted text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in-up"
          style="animation-delay: 0.2s;"
        >
          Record any sound. Let AI craft a professional track. Distribute to
          Spotify, Apple Music, and 150+ platforms — and start earning royalties today.
        </p>

        <!-- CTAs -->
        <div class="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12 animate-fade-in-up"
          style="animation-delay: 0.3s;"
        >
          <MvButton size="xl" @click="router.push('/register')">
            🎙 Start Recording Free
          </MvButton>
          <MvButton variant="ghost" size="xl" @click="router.push('/plans')">
            View Pricing
          </MvButton>
        </div>

        <!-- Platform trust line -->
        <p class="text-mv-text-muted text-sm mb-4 animate-fade-in-up" style="animation-delay: 0.4s;">
          Distribute to 150+ platforms
        </p>
        <div class="flex items-center justify-center gap-4 flex-wrap animate-fade-in-up" style="animation-delay: 0.5s;">
          <span v-for="p in platforms.slice(0, 6)" :key="p.name"
            class="text-xs px-3 py-1 rounded-full border border-white/10 text-mv-text-muted"
          >
            {{ p.name }}
          </span>
        </div>

        <!-- Stats -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-20 animate-fade-in-up" style="animation-delay: 0.6s;">
          <div v-for="stat in stats" :key="stat.label" class="text-center">
            <div class="text-2xl sm:text-3xl font-display font-bold text-gold-gradient">{{ stat.value }}</div>
            <div class="text-xs text-mv-text-muted mt-1">{{ stat.label }}</div>
          </div>
        </div>
      </div>

      <!-- Scroll indicator -->
      <div class="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-mv-text-muted animate-bounce">
        <span class="text-xs">Scroll</span>
        <div class="w-5 h-8 rounded-full border border-white/20 flex items-start justify-center p-1">
          <div class="w-1 h-2 rounded-full bg-mv-gold animate-[floatUp_2s_ease-in-out_infinite]" />
        </div>
      </div>
    </section>

    <!-- ─── HOW IT WORKS ──────────────────────────────────────── -->
    <section class="py-24 relative" data-animate="steps">
      <div class="section-container">
        <div class="text-center mb-16">
          <h2 class="font-display font-bold text-4xl sm:text-5xl text-white mb-4">
            Three Steps to <span class="text-gold-gradient">Your Song</span>
          </h2>
          <p class="text-mv-text-muted text-lg max-w-xl mx-auto">No music production experience needed.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          <!-- Connection lines -->
          <div class="hidden md:block absolute top-16 left-1/3 right-1/3 h-0.5 bg-gradient-to-r from-mv-purple to-mv-gold" />

          <div
            v-for="(step, i) in steps"
            :key="step.n"
            class="relative glass-card p-8 text-center transition-all duration-500"
            :class="observed.has('steps') ? 'animate-fade-in-up opacity-100' : 'opacity-0'"
            :style="`animation-delay: ${i * 0.15}s`"
          >
            <div class="text-5xl mb-4">{{ step.icon }}</div>
            <div class="font-orbitron text-mv-gold text-sm font-bold mb-2">STEP {{ step.n }}</div>
            <h3 class="text-xl font-display font-bold text-white mb-3">{{ step.title }}</h3>
            <p class="text-mv-text-muted text-sm leading-relaxed">{{ step.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ─── FEATURES ─────────────────────────────────────────── -->
    <section class="py-24 relative bg-mv-dark/30" data-animate="features">
      <div class="section-container">
        <div class="text-center mb-16">
          <h2 class="font-display font-bold text-4xl sm:text-5xl text-white mb-4">
            Everything You Need to <span class="text-purple-gradient">Create & Earn</span>
          </h2>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="(feat, i) in features"
            :key="feat.title"
            class="glass-card p-6 group hover:-translate-y-1 hover:border-mv-gold/20 transition-all duration-300 cursor-default"
            :class="observed.has('features') ? 'animate-fade-in-up' : 'opacity-0'"
            :style="`animation-delay: ${i * 0.08}s`"
          >
            <div
              class="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl mb-4 bg-gradient-to-br"
              :class="feat.color"
            >
              {{ feat.icon }}
            </div>
            <h3 class="text-white font-semibold text-lg mb-2 font-display">{{ feat.title }}</h3>
            <p class="text-mv-text-muted text-sm leading-relaxed">{{ feat.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ─── GENRE SHOWCASE ───────────────────────────────────── -->
    <section class="py-24" data-animate="genres">
      <div class="section-container">
        <div class="text-center mb-12">
          <h2 class="font-display font-bold text-4xl sm:text-5xl text-white mb-4">
            Create in Any <span class="text-gold-gradient">Genre</span>
          </h2>
          <p class="text-mv-text-muted text-lg">From chart-topping pop to timeless classical — your style, your rules.</p>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          <div
            v-for="(genre, i) in genres"
            :key="genre.name"
            class="group cursor-pointer glass-card p-5 text-center hover:-translate-y-1.5 hover:shadow-purple transition-all duration-300"
            :class="observed.has('genres') ? 'animate-fade-in-up' : 'opacity-0'"
            :style="`animation-delay: ${i * 0.06}s`"
            @click="router.push('/register')"
          >
            <div
              class="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center text-2xl bg-gradient-to-br"
              :class="genre.color"
            >
              {{ genre.icon }}
            </div>
            <span class="text-sm font-semibold text-white group-hover:text-mv-gold transition-colors">{{ genre.name }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ─── PLATFORM LOGOS ───────────────────────────────────── -->
    <section class="py-24 bg-mv-dark/40 relative overflow-hidden" data-animate="platforms">
      <div class="section-container text-center">
        <p class="text-mv-text-muted text-sm uppercase tracking-widest font-medium mb-4">Distribute to everywhere your fans listen</p>
        <h2 class="font-display font-bold text-4xl sm:text-5xl text-white mb-12">
          Your Music, <span class="text-gold-gradient">Everywhere</span>
        </h2>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div
            v-for="(p, i) in platforms"
            :key="p.name"
            class="glass-card p-6 flex flex-col items-center gap-3 hover:-translate-y-1 transition-all duration-300"
            :class="observed.has('platforms') ? 'animate-fade-in-up' : 'opacity-0'"
            :style="`animation-delay: ${i * 0.07}s`"
          >
            <div
              class="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl font-bold"
              :style="`background: ${p.color}20; color: ${p.color}; border: 1px solid ${p.color}40;`"
            >
              {{ p.symbol }}
            </div>
            <span class="text-sm font-semibold text-white">{{ p.name }}</span>
          </div>
        </div>
        <p class="text-mv-text-muted mt-8 text-sm">+ 142 more platforms including Pandora, Beatport, Napster, and more</p>
      </div>
    </section>

    <!-- ─── PRICING ──────────────────────────────────────────── -->
    <section class="py-24" data-animate="pricing">
      <div class="section-container">
        <div class="text-center mb-16">
          <h2 class="font-display font-bold text-4xl sm:text-5xl text-white mb-4">
            Simple, <span class="text-gold-gradient">Transparent</span> Pricing
          </h2>
          <p class="text-mv-text-muted text-lg">Start free. Upgrade when you're ready to distribute.</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 items-start">
          <div
            v-for="(plan, i) in plans"
            :key="plan.name"
            class="relative flex flex-col transition-all duration-500"
            :class="[
              plan.highlight
                ? 'glass-card-purple ring-2 ring-mv-gold/40 shadow-gold scale-105'
                : 'glass-card',
              observed.has('pricing') ? 'animate-fade-in-up' : 'opacity-0',
            ]"
            :style="`animation-delay: ${i * 0.1}s; padding: 1.5rem;`"
          >
            <!-- Popular badge -->
            <div v-if="plan.badge"
              class="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-mv-gold text-mv-deep text-xs font-bold whitespace-nowrap"
            >
              {{ plan.badge }}
            </div>

            <h3 class="text-xl font-display font-bold text-white mb-1">{{ plan.name }}</h3>
            <div class="flex items-baseline gap-1 mb-6">
              <span class="text-4xl font-orbitron font-bold" :class="plan.highlight ? 'text-mv-gold' : 'text-white'">{{ plan.price }}</span>
              <span class="text-mv-text-muted text-sm">{{ plan.period }}</span>
            </div>

            <ul class="space-y-3 flex-1 mb-8">
              <li v-for="feat in plan.features" :key="feat" class="flex items-center gap-2 text-sm text-mv-text-muted">
                <span class="text-mv-gold text-xs">✓</span>
                {{ feat }}
              </li>
            </ul>

            <MvButton
              :variant="plan.highlight ? 'gold' : 'ghost'"
              class="w-full"
              @click="router.push('/register')"
            >
              {{ plan.cta }}
            </MvButton>
          </div>
        </div>
      </div>
    </section>

    <!-- ─── TESTIMONIALS ─────────────────────────────────────── -->
    <section class="py-24 bg-mv-dark/30" data-animate="testimonials">
      <div class="section-container">
        <div class="text-center mb-16">
          <h2 class="font-display font-bold text-4xl sm:text-5xl text-white mb-4">
            Loved by <span class="text-purple-gradient">Creators</span>
          </h2>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div
            v-for="(t, i) in testimonials"
            :key="t.name"
            class="glass-card p-7 flex flex-col gap-4"
            :class="observed.has('testimonials') ? 'animate-fade-in-up' : 'opacity-0'"
            :style="`animation-delay: ${i * 0.15}s`"
          >
            <div class="flex gap-1">
              <span v-for="s in t.stars" :key="s" class="text-mv-gold">★</span>
            </div>
            <p class="text-mv-text-muted text-sm leading-relaxed italic flex-1">"{{ t.quote }}"</p>
            <div class="flex items-center gap-3 pt-2 border-t border-white/5">
              <div class="w-10 h-10 rounded-full bg-mv-purple/20 border border-mv-purple/30 flex items-center justify-center text-xl">
                {{ t.avatar }}
              </div>
              <div>
                <p class="text-sm font-semibold text-white">{{ t.name }}</p>
                <p class="text-xs text-mv-text-muted">{{ t.role }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ─── FINAL CTA ─────────────────────────────────────────── -->
    <section class="py-32 relative overflow-hidden">
      <div class="absolute inset-0" style="background: radial-gradient(ellipse 70% 80% at 50% 50%, rgba(139,92,246,0.12) 0%, transparent 70%);" />
      <div class="section-container text-center relative z-10">
        <h2 class="font-display font-bold leading-tight text-white mb-6"
          style="font-size: clamp(2rem, 5vw, 4rem);"
        >
          Start Your Musical Journey<br />
          <span class="text-gold-gradient">Today — It's Free</span>
        </h2>
        <p class="text-mv-text-muted text-lg mb-10 max-w-xl mx-auto">
          Join 500,000+ creators who turned their ideas into commercial music.
          No credit card required.
        </p>
        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <MvButton size="xl" class="animate-pulse-glow" @click="router.push('/register')">
            🎙 Create Your First Track Free
          </MvButton>
          <MvButton variant="ghost" size="xl" @click="router.push('/plans')">
            Compare Plans
          </MvButton>
        </div>
      </div>
    </section>

    <AppFooter />
  </div>
</template>
