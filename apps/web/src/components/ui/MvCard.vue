<script setup lang="ts">
defineProps<{
  variant?: 'default' | 'purple' | 'hover' | 'flat'
  padding?: 'none' | 'sm' | 'md' | 'lg'
}>()
</script>

<template>
  <div
    class="transition-all duration-300"
    :class="[
      variant === 'purple' ? 'glass-card-purple' : 'glass-card',
      variant === 'hover'  ? 'glass-card hover:border-mv-gold/30 hover:-translate-y-1 hover:shadow-gold cursor-pointer' : '',
      variant === 'flat'   ? 'bg-mv-surface rounded-2xl border border-white/5' : '',
      padding === 'none' ? '' : '',
      padding === 'sm'   ? 'p-4' : '',
      padding === 'lg'   ? 'p-8' : '',
      !padding || padding === 'md' ? 'p-6' : '',
    ]"
  >
    <slot />
  </div>
</template>
