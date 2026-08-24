<template>
  <AppLayout>
    <div class="p-8">
      <div class="flex justify-between items-center mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Projects</h1>
        <button @click="showCreateModal = true" class="btn-primary">
          + New Project
        </button>
      </div>

      <div v-if="loading" class="flex justify-center items-center h-64">
        <div class="text-gray-500">Loading projects...</div>
      </div>

      <div v-else-if="projects.length === 0" class="text-center py-16">
        <div class="text-gray-400 mb-4">
          <svg class="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
        </div>
        <h3 class="text-lg font-medium text-gray-900 mb-2">No projects yet</h3>
        <p class="text-gray-600 mb-4">Create your first project to get started</p>
        <button @click="showCreateModal = true" class="btn-primary">
          Create Project
        </button>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="project in projects"
          :key="project.id"
          class="glass-card p-6 hover:shadow-md transition-shadow cursor-pointer"
          @click="router.push(`/project/${project.id}`)"
        >
          <div class="flex items-start justify-between mb-4">
            <div class="flex items-center">
              <div
                class="w-4 h-4 rounded-full mr-3"
                :style="{ backgroundColor: project.color }"
              ></div>
              <h3 class="text-lg font-semibold text-gray-900">{{ project.name }}</h3>
            </div>
            <div class="flex gap-1">
              <button
                @click.stop="openShareModal(project.id)"
                class="text-gray-400 hover:text-blue-600 p-1"
                title="Share project"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
              </button>
              <button
                @click.stop="deleteProject(project.id)"
                class="text-gray-400 hover:text-red-600 p-1"
                title="Delete project"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
          <p class="text-sm text-gray-500">
            Created {{ formatDate(project.created_at) }}
          </p>
        </div>
      </div>
    </div>

    <div
      v-if="showCreateModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click.self="showCreateModal = false"
    >
      <div class="glass-modal p-6 w-full max-w-md">
        <h2 class="text-xl font-bold text-gray-900 mb-4">Create New Project</h2>
        <form @submit.prevent="createProject">
          <div class="space-y-4">
            <div>
              <label for="project-name" class="block text-sm font-medium text-gray-700 mb-1">
                Project Name
              </label>
              <input
                id="project-name"
                v-model="newProject.name"
                type="text"
                required
                class="input-field"
                placeholder="Enter project name"
              />
            </div>
            <div>
              <label for="project-color" class="block text-sm font-medium text-gray-700 mb-1">
                Project Color
              </label>
              <div class="flex gap-2">
                <input
                  id="project-color"
                  v-model="newProject.color"
                  type="color"
                  class="w-12 h-10 rounded cursor-pointer"
                />
                <input
                  v-model="newProject.color"
                  type="text"
                  class="input-field flex-1"
                  placeholder="#3B82F6"
                />
              </div>
            </div>
          </div>
          <div class="flex justify-end gap-3 mt-6">
            <button
              type="button"
              @click="showCreateModal = false"
              class="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" class="btn-primary">
              Create Project
            </button>
          </div>
        </form>
      </div>
    </div>

    <ShareModal
      v-if="showShareModal"
      :project-id="sharingProjectId"
      @close="showShareModal = false"
      @shared="onShared"
    />
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'
import { useAuth } from '../composables/useAuth'
import AppLayout from '../components/AppLayout.vue'
import ShareModal from '../components/ShareModal.vue'
import { format } from 'date-fns'

const router = useRouter()
const { user } = useAuth()

const projects = ref<any[]>([])
const loading = ref(true)
const showCreateModal = ref(false)
const newProject = ref({
  name: '',
  color: '#3B82F6',
})
const showShareModal = ref(false)
const sharingProjectId = ref('')

const openShareModal = (projectId: string) => {
  sharingProjectId.value = projectId
  showShareModal.value = true
}

const onShared = () => {
  // Share completed
}

const formatDate = (date: string) => {
  return format(new Date(date), 'MMM d, yyyy')
}

const fetchProjects = async () => {
  loading.value = true
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching projects:', error)
  } else {
    projects.value = data || []
  }
  loading.value = false
}

const createProject = async () => {
  if (!user.value) return

  const { error } = await supabase.from('projects').insert({
    user_id: user.value.id,
    name: newProject.value.name,
    color: newProject.value.color,
  })

  if (error) {
    console.error('Error creating project:', error)
  } else {
    showCreateModal.value = false
    newProject.value = { name: '', color: '#3B82F6' }
    fetchProjects()
  }
}

const deleteProject = async (id: string) => {
  if (!confirm('Are you sure you want to delete this project?')) return

  const { error } = await supabase.from('projects').delete().eq('id', id)

  if (error) {
    console.error('Error deleting project:', error)
  } else {
    fetchProjects()
  }
}

onMounted(() => {
  fetchProjects()
})
</script>
