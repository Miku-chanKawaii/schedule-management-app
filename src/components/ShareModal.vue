<template>
  <div
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    @click.self="$emit('close')"
  >
    <div class="glass-modal p-6 w-full max-w-md">
      <h2 class="text-xl font-bold text-gray-900 mb-4">Share Project</h2>
      <div>
        <label for="share-emails" class="block text-sm font-medium text-gray-700 mb-1">
          Recipient emails (one per line)
        </label>
        <textarea
          id="share-emails"
          v-model="emails"
          rows="4"
          class="input-field"
          placeholder="john@gmail.com&#10;anna@gmail.com&#10;team@gmail.com"
        ></textarea>
      </div>
      <div v-if="error" class="mt-3 text-sm text-red-600">{{ error }}</div>
      <div class="flex justify-end gap-3 mt-6">
        <button
          type="button"
          @click="$emit('close')"
          class="btn-secondary"
        >
          Cancel
        </button>
        <button
          type="button"
          :disabled="submitting || !emails.trim()"
          @click="handleShare"
          class="btn-primary"
        >
          {{ submitting ? 'Sharing...' : 'Share' }}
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

const emit = defineEmits<{
  close: []
  shared: []
}>()

const store = useShareStore()

const emails = ref('')
const error = ref('')
const submitting = ref(false)

const handleShare = async () => {
  error.value = ''
  const parsed = emails.value
    .split('\n')
    .map((e) => e.trim().toLowerCase())
    .filter((e) => e.length > 0 && e.includes('@'))

  if (parsed.length === 0) {
    error.value = 'Enter at least one valid email'
    return
  }

  submitting.value = true
  try {
    await store.shareProject(props.projectId, parsed)
    emit('shared')
    emit('close')
  } catch (_err) {
    error.value = 'Failed to share project'
  } finally {
    submitting.value = false
  }
}
</script>
