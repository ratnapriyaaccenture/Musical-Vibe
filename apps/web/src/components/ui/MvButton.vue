<script setup lang="ts">
defineProps<{
  variant?: 'gold' | 'ghost' | 'purple' | 'cyan' | 'danger'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  loading?: boolean
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
}>()
</script>

<template>
  <button
    :type="type ?? 'button'"
    :disabled="disabled || loading"
    class="inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-mv-gold/50"
    :class="[
      variant === 'gold'   || !variant ? 'btn-gold'   : '',
      variant === 'ghost'              ? 'btn-ghost'  : '',
      variant === 'purple'             ? 'btn-purple' : '',
      variant === 'cyan'               ? 'bg-mv-cyan text-mv-deep hover:shadow-cyan hover:-translate-y-px' : '',
      variant === 'danger'             ? 'bg-red-600 hover:bg-red-500 text-white' : '',
      size === 'sm'  ? 'px-4 py-2 text-sm'    : '',
      size === 'lg'  ? 'px-8 py-3.5 text-lg'  : '',
      size === 'xl'  ? 'px-10 py-4 text-xl'   : '',
      !size || size === 'md' ? 'px-6 py-3 text-base' : '',
    ]"
  >
    <svg v-if="loading" class="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
    </svg>
    <slot />
  </button>
</template>
