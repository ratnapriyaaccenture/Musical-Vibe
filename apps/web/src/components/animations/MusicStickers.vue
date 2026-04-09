<script setup lang="ts">
// Decorative musical sticker overlays — aria-hidden, pointer-events none
</script>

<template>
  <div class="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
    <!-- Vinyl record top-right -->
    <div class="absolute -top-8 -right-8 w-48 h-48 opacity-5 animate-spin-slow">
      <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="100" cy="100" r="98" stroke="#F0C040" stroke-width="2"/>
        <circle cx="100" cy="100" r="80" stroke="#F0C040" stroke-width="1" opacity="0.5"/>
        <circle cx="100" cy="100" r="60" stroke="#F0C040" stroke-width="1" opacity="0.4"/>
        <circle cx="100" cy="100" r="40" stroke="#F0C040" stroke-width="1" opacity="0.3"/>
        <circle cx="100" cy="100" r="20" stroke="#F0C040" stroke-width="2" opacity="0.8"/>
        <circle cx="100" cy="100" r="8" fill="#F0C040"/>
      </svg>
    </div>

    <!-- Headphones bottom-left -->
    <div class="absolute -bottom-4 -left-4 w-40 h-40 opacity-6"
      style="animation: floatSticker 8s ease-in-out infinite;">
      <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M40 110 C40 60 80 20 100 20 C120 20 160 60 160 110" stroke="#8B5CF6" stroke-width="8" stroke-linecap="round"/>
        <rect x="20" y="100" width="30" height="50" rx="12" fill="#8B5CF6" opacity="0.8"/>
        <rect x="150" y="100" width="30" height="50" rx="12" fill="#8B5CF6" opacity="0.8"/>
      </svg>
    </div>

    <!-- Music note mid-left -->
    <div class="absolute top-1/2 left-4 w-16 h-16 opacity-8 text-mv-purple-neon text-6xl select-none"
      style="animation: floatSticker 10s ease-in-out infinite 2s;">
      ♫
    </div>

    <!-- Piano keys bottom-right -->
    <div class="absolute bottom-16 right-8 opacity-5"
      style="animation: floatSticker 12s ease-in-out infinite 1s;">
      <svg width="120" height="60" viewBox="0 0 120 60">
        <rect x="0"  y="0" width="18" height="60" rx="2" fill="none" stroke="#F0C040" stroke-width="1.5"/>
        <rect x="20" y="0" width="18" height="60" rx="2" fill="none" stroke="#F0C040" stroke-width="1.5"/>
        <rect x="40" y="0" width="18" height="60" rx="2" fill="none" stroke="#F0C040" stroke-width="1.5"/>
        <rect x="60" y="0" width="18" height="60" rx="2" fill="none" stroke="#F0C040" stroke-width="1.5"/>
        <rect x="80" y="0" width="18" height="60" rx="2" fill="none" stroke="#F0C040" stroke-width="1.5"/>
        <rect x="100" y="0" width="18" height="60" rx="2" fill="none" stroke="#F0C040" stroke-width="1.5"/>
        <!-- Black keys -->
        <rect x="13" y="0" width="12" height="36" rx="2" fill="#F0C040" opacity="0.4"/>
        <rect x="33" y="0" width="12" height="36" rx="2" fill="#F0C040" opacity="0.4"/>
        <rect x="73" y="0" width="12" height="36" rx="2" fill="#F0C040" opacity="0.4"/>
        <rect x="93" y="0" width="12" height="36" rx="2" fill="#F0C040" opacity="0.4"/>
      </svg>
    </div>

    <!-- Treble clef center-right -->
    <div class="absolute top-1/3 right-6 text-8xl opacity-4 text-mv-cyan select-none"
      style="animation: floatSticker 14s ease-in-out infinite 4s;">
      𝄞
    </div>

    <!-- Microphone top-left area -->
    <div class="absolute top-32 left-8 opacity-5"
      style="animation: floatSticker 9s ease-in-out infinite 3s;">
      <svg width="40" height="64" viewBox="0 0 40 64" fill="none">
        <rect x="10" y="0" width="20" height="36" rx="10" stroke="#22D3EE" stroke-width="2"/>
        <path d="M4 28 C4 44 36 44 36 28" stroke="#22D3EE" stroke-width="2" stroke-linecap="round"/>
        <line x1="20" y1="44" x2="20" y2="56" stroke="#22D3EE" stroke-width="2"/>
        <line x1="10" y1="56" x2="30" y2="56" stroke="#22D3EE" stroke-width="2"/>
      </svg>
    </div>
  </div>
</template>

<style scoped>
@keyframes floatSticker {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  33%       { transform: translateY(-12px) rotate(3deg); }
  66%       { transform: translateY(6px) rotate(-2deg); }
}
</style>
