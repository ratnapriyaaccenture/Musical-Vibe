<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import { usePlayerStore } from '@/stores/player.store'
import AudioPlayer from '@/components/audio/AudioPlayer.vue'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const player = usePlayerStore()
const sidebarCollapsed = ref(false)

const navItems = [
  { icon: '⊞', label: 'Dashboard',  to: '/dashboard' },
  { icon: '🎙', label: 'Studio',     to: '/dashboard/studio' },
  { icon: '🎵', label: 'Library',    to: '/dashboard/library' },
  { icon: '🌍', label: 'Distribute', to: '/dashboard/distribute' },
  { icon: '★',  label: 'Plans',      to: '/plans' },
]
</script>

<template>
  <div class="flex h-screen bg-mv-deep overflow-hidden">
    <!-- Sidebar -->
    <aside
      class="flex-shrink-0 flex flex-col bg-mv-dark/80 backdrop-blur-glass border-r border-white/5 transition-all duration-300"
      :class="sidebarCollapsed ? 'w-16' : 'w-56'"
    >
      <!-- Logo -->
      <div class="h-16 flex items-center border-b border-white/5"
        :class="sidebarCollapsed ? 'justify-center px-3' : 'px-5 gap-2'"
      >
        <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-mv-gold to-mv-gold-mid flex items-center justify-center text-mv-deep font-bold text-lg flex-shrink-0">♪</div>
        <span v-if="!sidebarCollapsed" class="font-display font-bold text-white">Musical<span class="text-mv-gold">Vibe</span></span>
      </div>

      <!-- Nav -->
      <nav class="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group"
          :class="[
            route.path === item.to
              ? 'bg-mv-gold/10 text-mv-gold border border-mv-gold/20'
              : 'text-mv-text-muted hover:bg-white/5 hover:text-white',
            sidebarCollapsed ? 'justify-center' : '',
          ]"
          :title="sidebarCollapsed ? item.label : ''"
        >
          <span class="text-lg flex-shrink-0">{{ item.icon }}</span>
          <span v-if="!sidebarCollapsed" class="text-sm font-medium">{{ item.label }}</span>
        </RouterLink>
      </nav>

      <!-- User + collapse -->
      <div class="border-t border-white/5 p-3 space-y-2">
        <div v-if="!sidebarCollapsed" class="flex items-center gap-2 px-2 py-2">
          <div class="w-8 h-8 rounded-full bg-mv-purple/30 border border-mv-purple/40 flex items-center justify-center text-sm text-mv-purple-neon font-semibold flex-shrink-0">
            {{ auth.user?.displayName?.charAt(0)?.toUpperCase() ?? '?' }}
          </div>
          <div class="min-w-0">
            <p class="text-xs text-white font-medium truncate">{{ auth.user?.displayName }}</p>
            <p class="text-xs text-mv-text-muted truncate">{{ auth.user?.email }}</p>
          </div>
        </div>
        <button
          class="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-mv-text-muted hover:text-red-400 hover:bg-red-500/10 transition-all text-sm"
          :class="sidebarCollapsed ? 'justify-center' : ''"
          @click="auth.logout(); router.push('/')"
        >
          <span>⏻</span>
          <span v-if="!sidebarCollapsed">Sign Out</span>
        </button>
        <button
          class="w-full flex items-center justify-center py-2 rounded-xl text-mv-text-muted hover:text-white hover:bg-white/5 transition-all text-xs"
          @click="sidebarCollapsed = !sidebarCollapsed"
        >
          {{ sidebarCollapsed ? '▶' : '◀' }}
        </button>
      </div>
    </aside>

    <!-- Main content -->
    <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
      <!-- Top bar -->
      <div class="h-16 flex-shrink-0 border-b border-white/5 bg-mv-dark/50 backdrop-blur-sm flex items-center justify-between px-6">
        <div>
          <h1 class="text-white font-semibold capitalize">
            {{ route.name?.toString().replace('-', ' ') ?? 'Dashboard' }}
          </h1>
        </div>
        <RouterLink to="/dashboard/studio">
          <button class="btn-gold px-5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2">
            <span class="text-base">🎙</span> New Track
          </button>
        </RouterLink>
      </div>

      <!-- Page content -->
      <main class="flex-1 overflow-y-auto">
        <RouterView v-slot="{ Component }">
          <Transition name="page" mode="out-in">
            <component :is="Component" />
          </Transition>
        </RouterView>
      </main>

      <!-- Global audio player -->
      <AudioPlayer v-if="player.currentTrack" />
    </div>
  </div>
</template>
