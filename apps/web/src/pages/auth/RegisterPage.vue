<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import MvButton from '@/components/ui/MvButton.vue'
import MusicStickers from '@/components/animations/MusicStickers.vue'

const router = useRouter()
const auth = useAuthStore()

const name  = ref('')
const email = ref('')
const password = ref('')

async function submit() {
  await auth.register(email.value, password.value, name.value)
  router.push('/dashboard/studio')
}
</script>

<template>
  <div class="min-h-screen bg-mv-deep flex items-center justify-center p-4 relative">
    <MusicStickers />
    <div class="absolute inset-0" style="background: radial-gradient(ellipse 60% 60% at 50% 40%, rgba(240,192,64,0.08) 0%, transparent 70%);"/>

    <div class="w-full max-w-md relative z-10">
      <RouterLink to="/" class="flex items-center justify-center gap-2 mb-10">
        <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-mv-gold to-mv-gold-mid flex items-center justify-center text-mv-deep font-bold text-xl">♪</div>
        <span class="font-display font-bold text-2xl text-white">Musical<span class="text-mv-gold">Vibe</span></span>
      </RouterLink>

      <div class="glass-card p-8">
        <h1 class="text-2xl font-display font-bold text-white mb-2">Create your account</h1>
        <p class="text-mv-text-muted text-sm mb-8">Start generating commercial music for free. No credit card required.</p>

        <form class="space-y-5" @submit.prevent="submit">
          <div>
            <label class="block text-sm font-medium text-mv-text-muted mb-1.5">Display Name</label>
            <input
              v-model="name"
              type="text"
              required
              placeholder="Your artist name"
              class="w-full bg-mv-surface/60 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-mv-text-muted focus:outline-none focus:border-mv-gold/50 focus:ring-1 focus:ring-mv-gold/30 transition-all text-sm"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-mv-text-muted mb-1.5">Email</label>
            <input
              v-model="email"
              type="email"
              required
              placeholder="you@example.com"
              class="w-full bg-mv-surface/60 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-mv-text-muted focus:outline-none focus:border-mv-gold/50 focus:ring-1 focus:ring-mv-gold/30 transition-all text-sm"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-mv-text-muted mb-1.5">Password</label>
            <input
              v-model="password"
              type="password"
              required
              minlength="8"
              placeholder="At least 8 characters"
              class="w-full bg-mv-surface/60 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-mv-text-muted focus:outline-none focus:border-mv-gold/50 focus:ring-1 focus:ring-mv-gold/30 transition-all text-sm"
            />
          </div>

          <div v-if="auth.error" class="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            {{ auth.error }}
          </div>

          <MvButton type="submit" class="w-full" size="lg" :loading="auth.loading">
            Create Free Account
          </MvButton>
        </form>

        <p class="text-center text-xs text-mv-text-muted mt-4">
          By signing up, you agree to our
          <a href="#" class="text-mv-gold hover:underline">Terms of Service</a> and
          <a href="#" class="text-mv-gold hover:underline">Privacy Policy</a>
        </p>

        <p class="text-center text-sm text-mv-text-muted mt-6">
          Already have an account?
          <RouterLink to="/login" class="text-mv-gold hover:text-mv-gold-shine transition-colors font-medium">Sign in</RouterLink>
        </p>
      </div>
    </div>
  </div>
</template>
