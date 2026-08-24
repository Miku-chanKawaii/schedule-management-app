<template>
  <form @submit.prevent="handleSubmit" class="glass-card p-6 space-y-4">
    <h3 class="text-lg font-semibold text-gray-900">Create New Task</h3>

    <div>
      <label for="title" class="block text-sm font-medium text-gray-700 mb-1">
        Task Title *
      </label>
      <input
        id="title"
        v-model="form.title"
        type="text"
        class="input-field"
        placeholder="Enter task title"
        required
      />
      <p v-if="errors.title" class="text-red-600 text-sm mt-1">{{ errors.title }}</p>
    </div>

    <div>
      <label for="description" class="block text-sm font-medium text-gray-700 mb-1">
        Description
      </label>
      <textarea
        id="description"
        v-model="form.description"
        class="input-field"
        rows="3"
        placeholder="Enter task description (optional)"
      />
    </div>

    <div>
      <label for="priority" class="block text-sm font-medium text-gray-700 mb-1">
        Priority
      </label>
      <select v-model="form.priority" id="priority" class="input-field">
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>
    </div>

    <div class="flex gap-3 pt-2">
      <button
        type="submit"
        :disabled="isSubmitting"
        class="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {{ isSubmitting ? 'Creating...' : 'Create Task' }}
      </button>
      <button
        type="button"
        @click="resetForm"
        class="btn-secondary flex-1"
      >
        Clear
      </button>
    </div>

    <p v-if="errorMessage" class="text-red-600 text-sm bg-red-50 p-3 rounded">
      {{ errorMessage }}
    </p>
  </form>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useProjectStore } from '../stores/useProjectStore'

interface Props {
  projectId: string
}

const props = defineProps<Props>()
const store = useProjectStore()

const form = ref({
  title: '',
  description: '',
  priority: 'medium' as const,
})

const errors = ref({
  title: '',
})

const isSubmitting = ref(false)
const errorMessage = ref('')

const validateForm = () => {
  errors.value.title = ''
  errorMessage.value = ''

  if (!form.value.title.trim()) {
    errors.value.title = 'Title is required'
    return false
  }

  if (form.value.title.trim().length > 200) {
    errors.value.title = 'Title must be less than 200 characters'
    return false
  }

  return true
}

const resetForm = () => {
  form.value = {
    title: '',
    description: '',
    priority: 'medium',
  }
  errors.value.title = ''
  errorMessage.value = ''
}

const handleSubmit = async () => {
  if (!validateForm()) return

  isSubmitting.value = true
  errorMessage.value = ''

  try {
    await store.createTask({
      project_id: props.projectId,
      title: form.value.title.trim(),
      description: form.value.description.trim() || null,
      priority: form.value.priority,
      status: 'todo',
    })

    resetForm()
  } catch (_err) {
    errorMessage.value = 'Failed to create task. Please try again.'
  } finally {
    isSubmitting.value = false
  }
}
</script>
