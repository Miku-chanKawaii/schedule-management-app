<template>
  <AppLayout>
    <div class="flex flex-col h-screen">
      <div class="glass-header px-8 py-6">
        <div class="flex items-center">
          <router-link to="/" class="text-gray-500 hover:text-gray-700 mr-4">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </router-link>
          <div
            v-if="store.currentProject"
            class="w-4 h-4 rounded-full mr-3"
            :style="{ backgroundColor: store.currentProject.color }"
          ></div>
          <h1 class="text-2xl font-bold text-gray-900">
            {{ store.currentProject?.name || 'Loading...' }}
          </h1>
        </div>
      </div>

      <div class="flex-1 overflow-y-auto p-8">
        <div class="max-w-6xl mx-auto space-y-8">
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div class="lg:col-span-1">
              <TaskForm :project-id="projectId" />
            </div>
            <div class="lg:col-span-2">
              <TaskList :project-id="projectId" />
            </div>
          </div>

          <CalendarView :project-id="projectId" />
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useProjectStore } from '../stores/useProjectStore'
import AppLayout from '../components/AppLayout.vue'
import TaskForm from '../components/TaskForm.vue'
import TaskList from '../components/TaskList.vue'
import CalendarView from '../components/CalendarView.vue'

const route = useRoute()
const projectId = route.params.id as string
const store = useProjectStore()

onMounted(async () => {
  await store.fetchProject(projectId)
  await store.fetchTasks(projectId)
  await store.fetchSchedules()
})
</script>
