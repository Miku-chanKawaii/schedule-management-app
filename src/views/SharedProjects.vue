<template>
  <AppLayout>
    <div class="p-8">
      <h1 class="text-3xl font-bold text-gray-900 mb-8">Shared Projects</h1>

      <div v-if="store.loading" class="flex justify-center items-center h-64">
        <div class="text-gray-500">Loading...</div>
      </div>

      <div v-else-if="store.pendingShares.length === 0" class="text-center py-16">
        <div class="text-gray-400 mb-4">
          <svg class="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
        </div>
        <h3 class="text-lg font-medium text-gray-900 mb-2">No shared projects</h3>
        <p class="text-gray-600">When someone shares a project with you, it will appear here</p>
      </div>

      <div v-else class="space-y-4">
        <div
          v-for="share in store.pendingShares"
          :key="share.id"
          class="glass-card p-6"
        >
          <div class="flex items-start justify-between">
            <div class="flex items-center">
              <div
                class="w-4 h-4 rounded-full mr-3"
                :style="{ backgroundColor: share.project_color || '#3B82F6' }"
              ></div>
              <div>
                <h3 class="text-lg font-semibold text-gray-900">{{ share.project_name }}</h3>
                <p class="text-sm text-gray-500">
                  Shared by {{ share.sender_name }} on {{ formatDate(share.created_at) }}
                </p>
              </div>
            </div>

            <div class="flex gap-2">
              <button
                @click="handleAccept(share.id)"
                :disabled="store.loading"
                class="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
              >
                Accept
              </button>
              <button
                @click="handleReject(share.id)"
                :disabled="store.loading"
                class="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { format } from 'date-fns'
import { useShareStore } from '../stores/useShareStore'
import AppLayout from '../components/AppLayout.vue'

const store = useShareStore()

const formatDate = (date: string) => {
  return format(new Date(date), 'MMM d, yyyy')
}

const handleAccept = async (shareId: string) => {
  try {
    await store.acceptShare(shareId)
  } catch (_err) {
    alert('Failed to accept share')
  }
}

const handleReject = async (shareId: string) => {
  try {
    await store.rejectShare(shareId)
  } catch (_err) {
    alert('Failed to reject share')
  }
}

onMounted(() => {
  store.fetchPendingShares()
})
</script>
