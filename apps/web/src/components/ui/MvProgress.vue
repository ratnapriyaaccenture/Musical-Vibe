<script setup lang="ts">
defineProps<{
  value: number   // 0–100
  label?: string
  variant?: 'gold' | 'purple' | 'cyan'
  showPercent?: boolean
  animated?: boolean
}>()
</script>

<template>
  <div class="w-full">
    <div v-if="label || showPercent" class="flex justify-between items-center mb-2">
      <span v-if="label" class="text-sm text-mv-text-muted">{{ label }}</span>
      <span v-if="showPercent" class="text-sm font-orbitron text-mv-gold">{{ Math.round(value) }}%</span>
    </div>
    <div class="w-full h-2 bg-white/10 rounded-full overflow-hidden">
      <div
        class="h-full rounded-full transition-all duration-500"
        :class="[
          animated ? 'animate-shimmer bg-[length:200%_100%]' : '',
          variant === 'purple' ? 'bg-gradient-to-r from-mv-purple to-mv-purple-neon' : '',
          variant === 'cyan'   ? 'bg-gradient-to-r from-mv-cyan to-mv-cyan-neon'     : '',
          !variant || variant === 'gold' ? 'bg-gradient-to-r from-mv-gold to-mv-gold-shine' : '',
        ]"
        :style="{ width: `${Math.min(100, Math.max(0, value))}%` }"
      />
    </div>
  </div>
</template>
