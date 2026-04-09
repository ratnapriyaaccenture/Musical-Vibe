<script setup lang="ts">
import { useToast } from '@/composables/useToast'

const { toasts } = useToast()
</script>

<template>
  <Teleport to="body">
    <div class="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
      <TransitionGroup name="toast">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="glass-card px-5 py-3.5 rounded-xl flex items-center gap-3 shadow-card pointer-events-auto min-w-64 max-w-sm"
          :class="{
            'border-green-500/30': toast.type === 'success',
            'border-red-500/30':   toast.type === 'error',
            'border-mv-cyan/30':   toast.type === 'info',
          }"
        >
          <span v-if="toast.type === 'success'" class="text-green-400 text-lg">✓</span>
          <span v-else-if="toast.type === 'error'" class="text-red-400 text-lg">✕</span>
          <span v-else class="text-mv-cyan text-lg">ℹ</span>
          <p class="text-sm text-white flex-1">{{ toast.message }}</p>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.toast-enter-active { animation: slideInRight 0.3s ease-out; }
.toast-leave-active { animation: slideInRight 0.2s ease-in reverse; }
@keyframes slideInRight {
  from { opacity: 0; transform: translateX(40px); }
  to   { opacity: 1; transform: translateX(0); }
}
</style>
