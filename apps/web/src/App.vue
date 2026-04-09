<script setup lang="ts">
import { onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth.store'
import FloatingNotes from '@/components/animations/FloatingNotes.vue'
import MvToast from '@/components/ui/MvToast.vue'

const auth = useAuthStore()
onMounted(() => auth.fetchMe())
</script>

<template>
  <div class="min-h-screen bg-mv-deep text-white">
    <FloatingNotes />
    <RouterView v-slot="{ Component, route }">
      <Transition name="page" mode="out-in">
        <component :is="Component" :key="route.path" />
      </Transition>
    </RouterView>
    <MvToast />
  </div>
</template>
