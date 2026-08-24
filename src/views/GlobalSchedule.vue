<template>
  <AppLayout>
    <div class="flex flex-col h-screen">
      <div class="glass-header px-8 py-6">
        <h1 class="text-2xl font-bold text-gray-900">Global Schedule</h1>
      </div>

      <div class="flex-1 overflow-y-auto p-8">
        <div class="max-w-full mx-auto">
          <CalendarView />
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useProjectStore } from '../stores/useProjectStore'
import CalendarView from '../components/CalendarView.vue'
import AppLayout from '../components/AppLayout.vue'

const store = useProjectStore()

onMounted(async () => {
  await store.fetchAllTasks()
  await store.fetchAllSchedules()
})
</script>
