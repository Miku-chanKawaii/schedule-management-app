<template>
  <div
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    @click.self="$emit('close')"
  >
    <div class="glass-modal p-6 w-full max-w-md">
      <h2 class="text-xl font-bold text-gray-900 mb-4">Share Project</h2>

      <div v-if="successMessage" class="mb-4 p-3 rounded-lg bg-green-50 text-sm text-green-700">
        {{ successMessage }}
      </div>

      <div v-else>
        <label for="share-email" class="block text-sm font-medium text-gray-700 mb-1">
          Recipient email
        </label>
        <input
          id="share-email"
          v-model="email"
          type="email"
          class="input-field"
          placeholder="john@gmail.com"
          :disabled="submitting"
          @keydown.enter="handleShare"
        />
        <p class="mt-2 text-xs text-gray-500">
          The recipient will find this request on their Shared Projects page.
        </p>
      </div>

      <div v-if="error" class="mt-3 text-sm text-red-600">{{ error }}</div>

      <div class="flex justify-end gap-3 mt-6">
        <button
          type="button"
          @click="$emit('close')"
          class="btn-secondary"
        >
          {{ successMessage ? 'Done' : 'Cancel' }}
        </button>
        <button
          v-if="!successMessage"
          type="button"
          :disabled="submitting || !email.trim()"
          @click="handleShare"
          class="btn-primary"
        >
          {{ submitting ? 'Sending...' : 'Send Request' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useShareStore } from '../stores/useShareStore'

const props = defineProps<{
  projectId: string
}>()

const store = useShareStore()

const email = ref('')
const error = ref('')
const successMessage = ref('')
const submitting = ref(false)

const validateEmail = (value: string): string | null => {
  const trimmed = value.trim()
  if (!trimmed) return 'Enter the recipient\'s email address'
  if (!/^[^\s@]+@[^\s@\r\n]+\.[^\s@]+$/.test(trimmed)) {
    return 'Enter a valid email address'
  }
  return null
}

const handleShare = async () => {
  error.value = ''

  const validationError = validateEmail(email.value)
  if (validationError) {
    error.value = validationError
    return
  }

  submitting.value = true
  try {
    await store.shareProject(props.projectId, email.value)
    successMessage.value = 'Request sent. The recipient will find it on their Shared Projects page.'
  } catch (err: any) {
    error.value = err?.message || 'Failed to send the sharing request'
  } finally {
    submitting.value = false
  }
}
</script>
