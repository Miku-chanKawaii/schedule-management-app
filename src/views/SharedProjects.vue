<template>
  <AppLayout>
    <div class="p-8">
      <h1 class="text-3xl font-bold text-gray-900 mb-8">Shared Projects</h1>

      <div v-if="store.loading" class="flex justify-center items-center h-64">
        <div class="text-gray-500">Loading...</div>
      </div>

      <div v-else-if="store.error" class="mb-6 p-4 rounded-lg bg-red-50 text-sm text-red-700">
        {{ store.error }}
        <button type="button" class="ml-2 underline font-medium" @click="store.fetchPendingShares()">
          Retry
        </button>
      </div>

      <div v-else-if="store.pendingShares.length === 0" class="text-center py-16">
        <div class="text-gray-400 mb-4">
          <svg class="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
        </div>
        <h3 class="text-lg font-medium text-gray-900 mb-2">No shared projects</h3>
        <p class="text-gray-600">When someone shares a project with you, it will appear here</p>
      </div>

      <div v-else class="space-y-4">
        <div v-for="share in store.pendingShares" :key="share.id" class="glass-card p-6">
          <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div class="flex items-center">
              <div class="w-4 h-4 rounded-full mr-3 flex-shrink-0"
                :style="{ backgroundColor: share.project_color || '#3B82F6' }"></div>
              <div>
                <h3 class="text-lg font-semibold text-gray-900">{{ share.project_name }}</h3>
                <p class="text-sm text-gray-500">
                  Shared by {{ share.sender_name }} on {{ formatDate(share.created_at) }}
                </p>
              </div>
            </div>

            <div class="flex gap-2">
              <button type="button" :disabled="actionInProgress !== null"
                class="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                @click="handleAccept(share)">
                {{ actionInProgress === share.id ? 'Accepting...' : 'Accept' }}
              </button>
              <button type="button" :disabled="actionInProgress !== null"
                class="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
                @click="handleDecline(share)">
                {{ actionInProgress === share.id ? 'Declining...' : 'Decline' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="pageError" class="fixed bottom-6 right-6 p-4 rounded-lg bg-red-600 text-white text-sm shadow-lg z-50">
        {{ pageError }}
      </div>

      <div v-if="successMessage"
        class="fixed bottom-6 right-6 p-4 rounded-lg bg-green-600 text-white text-sm shadow-lg z-50">
        {{ successMessage }}
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { format } from 'date-fns'
import { useShareStore, type PendingShare } from '../stores/useShareStore'
import AppLayout from '../components/AppLayout.vue'

const store = useShareStore()
const router = useRouter()

const actionInProgress = ref<string | null>(null)
const pageError = ref('')
const successMessage = ref('')

const showSuccess = (message: string) => {
  successMessage.value = message
  window.setTimeout(() => {
    successMessage.value = ''
  }, 6000)
}

const formatDate = (date: string) => {
  return format(new Date(date), 'MMM d, yyyy')
}

const handleAccept = async (share: PendingShare) => {
  if (actionInProgress.value) return
  actionInProgress.value = share.id
  pageError.value = ''
  try {
    await store.acceptShare(share.id)
    showSuccess(`"${share.project_name}" was added to your projects`)
    router.push('/')
  } catch (err: any) {
    pageError.value = err?.message || 'Failed to accept the share request'
  } finally {
    actionInProgress.value = null
  }
}

const handleDecline = async (share: PendingShare) => {
  if (actionInProgress.value) return
  actionInProgress.value = share.id
  pageError.value = ''
  try {
    await store.declineShare(share.id)
    showSuccess('The share request was declined')
  } catch (err: any) {
    pageError.value = err?.message || 'Failed to decline the share request'
  } finally {
    actionInProgress.value = null
  }
}

onMounted(() => {
  store.fetchPendingShares()
})
</script>
