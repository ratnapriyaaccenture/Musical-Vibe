<script setup lang="ts">
const platforms = ['Spotify', 'Apple Music', 'YouTube Music', 'Amazon Music', 'Tidal', 'Deezer']
const currentYear = new Date().getFullYear()
</script>

<template>
  <footer class="border-t border-white/5 bg-mv-dark/60 backdrop-blur-sm mt-24">
    <div class="section-container py-16">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-12">
        <!-- Brand -->
        <div class="md:col-span-1">
          <div class="flex items-center gap-2 mb-4">
            <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-mv-gold to-mv-gold-mid flex items-center justify-center text-mv-deep font-bold text-xl">♪</div>
            <span class="font-display font-bold text-xl text-white">Musical<span class="text-mv-gold">Vibe</span></span>
          </div>
          <p class="text-mv-text-muted text-sm leading-relaxed mb-6">
            Transform your voice into commercial music. Distribute to 150+ platforms worldwide and start earning royalties.
          </p>
          <!-- Equalizer animation -->
          <div class="flex items-end gap-1 h-8">
            <div v-for="i in 7" :key="i" class="eq-bar w-1 bg-gradient-to-t from-mv-purple to-mv-cyan rounded-full"
              :style="`height: ${16 + Math.random() * 16}px; animation: eqBar ${0.8 + i * 0.15}s ease-in-out infinite ${i * 0.1}s;`"
            />
          </div>
        </div>

        <!-- Product -->
        <div>
          <h4 class="text-white font-semibold mb-4">Product</h4>
          <ul class="space-y-3">
            <li v-for="item in ['Studio', 'AI Generation', 'Distribution', 'Analytics', 'Pricing']" :key="item">
              <a href="#" class="text-mv-text-muted hover:text-mv-gold transition-colors text-sm">{{ item }}</a>
            </li>
          </ul>
        </div>

        <!-- Platforms -->
        <div>
          <h4 class="text-white font-semibold mb-4">Platforms</h4>
          <ul class="space-y-3">
            <li v-for="p in platforms" :key="p">
              <span class="text-mv-text-muted text-sm">{{ p }}</span>
            </li>
          </ul>
        </div>

        <!-- Company -->
        <div>
          <h4 class="text-white font-semibold mb-4">Company</h4>
          <ul class="space-y-3">
            <li v-for="item in ['About', 'Blog', 'Careers', 'Press', 'Privacy Policy', 'Terms of Service']" :key="item">
              <a href="#" class="text-mv-text-muted hover:text-mv-gold transition-colors text-sm">{{ item }}</a>
            </li>
          </ul>
        </div>
      </div>

      <div class="mt-12 pt-8 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4">
        <p class="text-mv-text-muted text-sm">© {{ currentYear }} MusicalVibe. All rights reserved.</p>
        <p class="text-mv-text-muted text-sm">Made with ♪ for creators worldwide</p>
      </div>
    </div>
  </footer>
</template>
