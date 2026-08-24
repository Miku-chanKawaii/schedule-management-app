<template>
  <div class="space-y-4">
    <h3 class="text-lg font-semibold text-gray-900">Tasks</h3>

    <div v-if="store.loadingTasks" class="flex justify-center py-8">
      <div class="text-gray-500">Loading tasks...</div>
    </div>

    <div v-else-if="tasks.length === 0" class="glass-card p-8 text-center">
      <div class="text-gray-400 mb-2">
        <svg class="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      </div>
      <h4 class="text-gray-700 font-medium">No tasks yet</h4>
      <p class="text-gray-500 text-sm">Create one above to get started</p>
    </div>

    <div v-else class="space-y-3">
      <div
        v-for="task in tasks"
        :key="task.id"
        class="glass-card p-4 hover:shadow-md transition-shadow"
      >
        <div class="flex items-start gap-3">
          <select
            :value="task.status"
            @change="(e) => store.updateTaskStatus(task.id, (e.target as HTMLSelectElement).value as any)"
            class="mt-1 text-sm font-medium text-gray-700 border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>

          <div class="flex-1">
            <h4 class="font-semibold text-gray-900">{{ task.title }}</h4>
            <p v-if="task.description" class="text-gray-600 text-sm mt-1">
              {{ task.description }}
            </p>
            <div class="flex items-center gap-2 mt-2">
              <span
                :class="[
                  'inline-block px-2 py-1 rounded text-xs font-medium',
                  priorityColors[task.priority]
                ]"
              >
                {{ task.priority }}
              </span>
              <span class="text-gray-500 text-xs">
                {{ formatDate(task.created_at) }}
              </span>
            </div>
          </div>

          <button
            @click="deleteTaskHandler(task.id)"
            class="text-gray-400 hover:text-red-600 transition-colors p-1"
            title="Delete task"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { formatDistanceToNow } from 'date-fns'
import { useProjectStore } from '../stores/useProjectStore'

interface Props {
  projectId: string
}

const props = defineProps<Props>()

const store = useProjectStore()

const tasks = computed(() => {
  return store.tasks.filter(t => t.project_id === props.projectId)
})

const priorityColors: Record<string, string> = {
  low: 'bg-gray-100 text-gray-800',
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-red-100 text-red-800',
}

const formatDate = (date: string) => {
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

const deleteTaskHandler = async (taskId: string) => {
  if (!confirm('Are you sure you want to delete this task?')) return

  try {
    await store.deleteTask(taskId)
  } catch (_err) {
    alert('Failed to delete task')
  }
}
</script>
