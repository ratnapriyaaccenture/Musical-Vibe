<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import MvButton from '@/components/ui/MvButton.vue'

const router = useRouter()
const auth = useAuthStore()
const scrolled = ref(false)
const mobileOpen = ref(false)

function handleScroll() {
  scrolled.value = window.scrollY > 40
}
onMounted(() => window.addEventListener('scroll', handleScroll, { passive: true }))
onUnmounted(() => window.removeEventListener('scroll', handleScroll))

const navLinks = [
  { label: 'Studio',      to: '/dashboard/studio' },
  { label: 'Library',     to: '/dashboard/library' },
  { label: 'Distribute',  to: '/dashboard/distribute' },
  { label: 'Pricing',     to: '/plans' },
]
</script>

<template>
  <header
    class="fixed top-0 left-0 right-0 z-40 transition-all duration-300"
    :class="scrolled
      ? 'bg-mv-dark/90 backdrop-blur-glass border-b border-white/5 shadow-card'
      : 'bg-transparent'"
  >
    <div class="section-container h-16 flex items-center justify-between">
      <!-- Logo -->
      <RouterLink to="/" class="flex items-center gap-2 group">
        <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-mv-gold to-mv-gold-mid flex items-center justify-center text-mv-deep font-bold text-xl shadow-gold">
          ♪
        </div>
        <span class="font-display font-bold text-xl text-white">
          Musical<span class="text-mv-gold">Vibe</span>
        </span>
      </RouterLink>

      <!-- Desktop nav -->
      <nav class="hidden md:flex items-center gap-8">
        <RouterLink
          v-for="link in navLinks"
          :key="link.to"
          :to="link.to"
          class="text-mv-text-muted hover:text-white transition-colors text-sm font-medium"
          active-class="text-mv-gold"
        >
          {{ link.label }}
        </RouterLink>
      </nav>

      <!-- CTA -->
      <div class="hidden md:flex items-center gap-3">
        <template v-if="auth.isAuthenticated">
          <RouterLink to="/dashboard">
            <MvButton variant="ghost" size="sm">Dashboard</MvButton>
          </RouterLink>
          <button
            class="w-9 h-9 rounded-full bg-mv-purple/20 border border-mv-purple/30 flex items-center justify-center text-sm text-mv-purple-neon hover:bg-mv-purple/30 transition-colors"
            @click="auth.logout(); router.push('/')"
          >
            ⏻
          </button>
        </template>
        <template v-else>
          <RouterLink to="/login">
            <MvButton variant="ghost" size="sm">Sign In</MvButton>
          </RouterLink>
          <RouterLink to="/register">
            <MvButton size="sm">Get Started Free</MvButton>
          </RouterLink>
        </template>
      </div>

      <!-- Mobile hamburger -->
      <button
        class="md:hidden w-9 h-9 flex flex-col justify-center items-center gap-1.5"
        @click="mobileOpen = !mobileOpen"
      >
        <span
          v-for="i in 3" :key="i"
          class="block h-0.5 bg-white transition-all duration-200"
          :class="[
            i === 1 ? (mobileOpen ? 'w-5 rotate-45 translate-y-2' : 'w-5') : '',
            i === 2 ? (mobileOpen ? 'w-0 opacity-0' : 'w-4') : '',
            i === 3 ? (mobileOpen ? 'w-5 -rotate-45 -translate-y-2' : 'w-3') : '',
          ]"
        />
      </button>
    </div>

    <!-- Mobile menu -->
    <Transition name="fade">
      <div v-if="mobileOpen" class="md:hidden bg-mv-surface/95 backdrop-blur-glass border-t border-white/5 px-4 py-4 flex flex-col gap-3">
        <RouterLink
          v-for="link in navLinks"
          :key="link.to"
          :to="link.to"
          class="py-2.5 px-4 rounded-lg text-mv-text-muted hover:text-white hover:bg-white/5 transition-colors"
          @click="mobileOpen = false"
        >
          {{ link.label }}
        </RouterLink>
        <div class="flex gap-3 pt-2 border-t border-white/10">
          <RouterLink to="/login" class="flex-1" @click="mobileOpen = false">
            <MvButton variant="ghost" class="w-full">Sign In</MvButton>
          </RouterLink>
          <RouterLink to="/register" class="flex-1" @click="mobileOpen = false">
            <MvButton class="w-full">Get Started</MvButton>
          </RouterLink>
        </div>
      </div>
    </Transition>
  </header>
</template>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s, transform 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; transform: translateY(-8px); }
</style>
