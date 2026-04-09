<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import MvButton from './MvButton.vue'

const props = defineProps<{ title?: string; size?: 'sm' | 'md' | 'lg' | 'xl' }>()
const emit = defineEmits<{ close: [] }>()

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('close')
}
onMounted(() => document.addEventListener('keydown', onKey))
onUnmounted(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <Teleport to="body">
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        class="absolute inset-0 bg-black/70 backdrop-blur-sm"
        @click="emit('close')"
      />
      <div
        class="relative glass-card-purple shadow-modal animate-scale-in"
        :class="{
          'w-full max-w-sm':  size === 'sm',
          'w-full max-w-lg':  !size || size === 'md',
          'w-full max-w-2xl': size === 'lg',
          'w-full max-w-4xl': size === 'xl',
        }"
      >
        <!-- Header -->
        <div v-if="title" class="flex items-center justify-between p-6 border-b border-white/10">
          <h2 class="text-xl font-semibold font-display text-mv-gold">{{ title }}</h2>
          <button
            class="w-8 h-8 rounded-lg flex items-center justify-center text-mv-text-muted hover:text-white hover:bg-white/10 transition-colors"
            @click="emit('close')"
          >
            ✕
          </button>
        </div>
        <div class="p-6">
          <slot />
        </div>
        <div v-if="$slots.footer" class="px-6 pb-6 flex gap-3 justify-end">
          <slot name="footer" />
        </div>
      </div>
    </div>
  </Teleport>
</template>
