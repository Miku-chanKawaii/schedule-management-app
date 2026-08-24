<template>
  <div v-if="loading" class="min-h-screen flex items-center justify-center">
    <div class="text-gray-500">Loading...</div>
  </div>
  <router-view v-else />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useAuth } from './composables/useAuth'

const { loading, initAuth } = useAuth()

onMounted(() => {
  initAuth()
})
</script>
