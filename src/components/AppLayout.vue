<template>
  <div
    class="min-h-screen"
    :class="{ 'bg-gray-50': !themeBackgroundUrl }"
    :style="themeBackgroundUrl ? {
      backgroundImage: `url(${themeBackgroundUrl})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat'
    } : {}"
  >
    <div class="flex h-screen overflow-hidden">
      <aside class="w-64 glass-sidebar flex flex-col">
        <div class="p-6 border-b border-gray-200">
          <h1 class="text-2xl font-bold text-gray-900">Schedule App</h1>
        </div>

        <nav class="flex-1 p-4 space-y-1">
          <router-link
            to="/"
            class="flex items-center px-4 py-2 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
            :class="{ 'bg-blue-50 text-blue-700': $route.name === 'Dashboard' }"
          >
            <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
            Projects
          </router-link>

          <router-link
            to="/schedule"
            class="flex items-center px-4 py-2 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
            :class="{ 'bg-blue-50 text-blue-700': $route.name === 'GlobalSchedule' }"
          >
            <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10m-11 8h12a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            Schedule
          </router-link>

          <router-link
            to="/shared-projects"
            class="flex items-center px-4 py-2 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
            :class="{ 'bg-blue-50 text-blue-700': $route.name === 'SharedProjects' }"
          >
            <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
            </svg>
            Shared Projects
          </router-link>

          <router-link
            to="/settings"
            class="flex items-center px-4 py-2 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
            :class="{ 'bg-blue-50 text-blue-700': $route.name === 'Settings' }"
          >
            <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Settings
          </router-link>
        </nav>

        <div class="p-4 border-t border-gray-200">
          <div class="flex items-center justify-between">
            <div class="flex items-center">
              <div
                v-if="avatarUrl"
                class="w-8 h-8 rounded-full bg-cover bg-center"
                :style="{ backgroundImage: `url(${avatarUrl})` }"
              ></div>
              <div
                v-else
                class="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-medium"
              >
                {{ userInitial }}
              </div>
              <span class="ml-3 text-sm font-medium text-gray-700">{{ userName }}</span>
            </div>
            <button
              @click="handleSignOut"
              class="text-gray-500 hover:text-gray-700"
              title="Sign out"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      <main class="flex-1 overflow-y-auto">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'
import { supabase } from '../lib/supabase'

const router = useRouter()
const { signOut, user } = useAuth()

const userName = ref('')
const avatarUrl = ref('')
const themeType = ref('default')
const themeImageUrl = ref('')

const userInitial = computed(() => userName.value.charAt(0).toUpperCase() || 'U')

const themeBackgroundUrl = computed(() => {
  if (themeType.value === 'default') return ''
  return themeImageUrl.value
})

const handleSignOut = async () => {
  await signOut()
  router.push('/login')
}

const loadProfile = async () => {
  if (user.value) {
    const { data } = await supabase
      .from('profiles')
      .select('name, avatar_url, theme_type, theme_image_url')
      .eq('id', user.value.id)
      .maybeSingle()

    if (data) {
      userName.value = data.name || ''
      avatarUrl.value = data.avatar_url || ''
      themeType.value = data.theme_type || 'default'
      themeImageUrl.value = data.theme_image_url || ''
    }
  }
}

const handleThemeUpdate = () => {
  loadProfile()
}

onMounted(() => {
  loadProfile()
  window.addEventListener('theme-updated', handleThemeUpdate)
})

onUnmounted(() => {
  window.removeEventListener('theme-updated', handleThemeUpdate)
})
</script>
