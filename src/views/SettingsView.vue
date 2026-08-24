<template>
  <AppLayout>
    <div class="p-8">
      <h1 class="text-3xl font-bold text-gray-900 mb-8">Settings</h1>

      <div class="max-w-2xl space-y-8">
        <!-- Profile Section -->
        <div class="glass-card p-6">
          <h2 class="text-xl font-semibold text-gray-900 mb-4">Profile</h2>

          <div class="space-y-4">
            <div>
              <label for="username" class="block text-sm font-medium text-gray-700 mb-1">
                Username
              </label>
              <input
                id="username"
                v-model="profileForm.name"
                type="text"
                class="input-field"
                placeholder="Enter your username"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Avatar
              </label>
              <div class="flex items-center gap-4">
                <div
                  v-if="profileForm.avatar_url"
                  class="w-16 h-16 rounded-full bg-cover bg-center"
                  :style="{ backgroundImage: `url(${profileForm.avatar_url})` }"
                ></div>
                <div
                  v-else
                  class="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center text-white text-xl font-medium"
                >
                  {{ profileForm.name?.charAt(0).toUpperCase() || 'U' }}
                </div>
                <label class="btn-secondary cursor-pointer">
                  {{ profileForm.avatar_url ? 'Change' : 'Upload' }}
                  <input
                    type="file"
                    accept="image/*"
                    class="hidden"
                    @change="handleAvatarUpload"
                  />
                </label>
                <button
                  v-if="profileForm.avatar_url"
                  type="button"
                  @click="profileForm.avatar_url = ''"
                  class="text-red-600 hover:text-red-800 text-sm"
                >
                  Remove
                </button>
              </div>
            </div>

            <div class="flex justify-end">
              <button
                type="button"
                :disabled="savingProfile"
                @click="saveProfile"
                class="btn-primary"
              >
                {{ savingProfile ? 'Saving...' : 'Save Profile' }}
              </button>
            </div>

            <p v-if="profileMessage" :class="profileError ? 'text-red-600' : 'text-green-600'" class="text-sm">
              {{ profileMessage }}
            </p>
          </div>
        </div>

        <!-- Security Section -->
        <div class="glass-card p-6">
          <h2 class="text-xl font-semibold text-gray-900 mb-4">Security</h2>

          <div class="space-y-4">
            <div>
              <label for="new-password" class="block text-sm font-medium text-gray-700 mb-1">
                New Password
              </label>
              <input
                id="new-password"
                v-model="passwordForm.newPassword"
                type="password"
                class="input-field"
                placeholder="Enter new password"
              />
            </div>

            <div>
              <label for="confirm-password" class="block text-sm font-medium text-gray-700 mb-1">
                Confirm Password
              </label>
              <input
                id="confirm-password"
                v-model="passwordForm.confirmPassword"
                type="password"
                class="input-field"
                placeholder="Confirm new password"
              />
            </div>

            <div class="flex justify-end">
              <button
                type="button"
                :disabled="savingPassword || !passwordForm.newPassword"
                @click="changePassword"
                class="btn-primary"
              >
                {{ savingPassword ? 'Updating...' : 'Change Password' }}
              </button>
            </div>

            <p v-if="passwordMessage" :class="passwordError ? 'text-red-600' : 'text-green-600'" class="text-sm">
              {{ passwordMessage }}
            </p>
          </div>
        </div>

        <!-- Theme Section -->
        <div class="glass-card p-6">
          <h2 class="text-xl font-semibold text-gray-900 mb-4">Theme</h2>

          <div class="space-y-6">
            <!-- Default Theme -->
            <div>
              <h3 class="text-sm font-medium text-gray-700 mb-2">Default</h3>
              <button
                type="button"
                @click="selectTheme('default', '')"
                :class="[
                  'w-full h-20 rounded-lg border-2 transition-colors',
                  themeForm.theme_type === 'default'
                    ? 'border-blue-600 bg-gray-100'
                    : 'border-gray-200 bg-gray-50'
                ]"
              >
                <span class="text-gray-600">Default Background</span>
              </button>
            </div>

            <!-- Preset Backgrounds -->
            <div>
              <h3 class="text-sm font-medium text-gray-700 mb-2">Preset Backgrounds</h3>
              <div class="grid grid-cols-3 gap-3">
                <button
                  v-for="(preset, index) in presetThemes"
                  :key="index"
                  type="button"
                  @click="selectTheme('preset', preset)"
                  :class="[
                    'h-20 rounded-lg bg-cover bg-center border-2 transition-all',
                    themeForm.theme_type === 'preset' && themeForm.theme_image_url === preset
                      ? 'border-blue-600 ring-2 ring-blue-300'
                      : 'border-gray-200'
                  ]"
                  :style="{ backgroundImage: `url(${preset})` }"
                ></button>
              </div>
            </div>

            <!-- Custom Background -->
            <div>
              <h3 class="text-sm font-medium text-gray-700 mb-2">Custom Background</h3>
              <div class="flex items-center gap-4">
                <div
                  v-if="themeForm.theme_type === 'custom' && themeForm.theme_image_url"
                  class="w-24 h-16 rounded-lg bg-cover bg-center border border-gray-200"
                  :style="{ backgroundImage: `url(${themeForm.theme_image_url})` }"
                ></div>
                <label class="btn-secondary cursor-pointer">
                  Upload Image
                  <input
                    type="file"
                    accept="image/*"
                    class="hidden"
                    @change="handleThemeUpload"
                  />
                </label>
                <button
                  v-if="themeForm.theme_type === 'custom'"
                  type="button"
                  @click="selectTheme('default', '')"
                  class="text-red-600 hover:text-red-800 text-sm"
                >
                  Remove
                </button>
              </div>
            </div>

            <div class="flex justify-end">
              <button
                type="button"
                :disabled="savingTheme"
                @click="saveTheme"
                class="btn-primary"
              >
                {{ savingTheme ? 'Saving...' : 'Save Theme' }}
              </button>
            </div>

            <p v-if="themeMessage" :class="themeError ? 'text-red-600' : 'text-green-600'" class="text-sm">
              {{ themeMessage }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import { supabase } from '../lib/supabase'
import { useAuth } from '../composables/useAuth'
import AppLayout from '../components/AppLayout.vue'

const { user } = useAuth()

const presetThemes = [
  'https://images.pexels.com/photos/2559941/pexels-photo-2559941.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/1367192/pexels-photo-1367192.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/903007/pexels-photo-903007.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/1293120/pexels-photo-1293120.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/1761279/pexels-photo-1761279.jpeg?auto=compress&cs=tinysrgb&w=800',
]

const profileForm = reactive({
  name: '',
  avatar_url: '',
})

const passwordForm = reactive({
  newPassword: '',
  confirmPassword: '',
})

const themeForm = reactive({
  theme_type: 'default' as 'default' | 'preset' | 'custom',
  theme_image_url: '',
})

const savingProfile = ref(false)
const savingPassword = ref(false)
const savingTheme = ref(false)

const profileMessage = ref('')
const profileError = ref(false)
const passwordMessage = ref('')
const passwordError = ref(false)
const themeMessage = ref('')
const themeError = ref(false)

const loadProfile = async () => {
  if (!user.value) return

  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.value.id)
    .maybeSingle()

  if (data) {
    profileForm.name = data.name || ''
    profileForm.avatar_url = data.avatar_url || ''
    themeForm.theme_type = data.theme_type || 'default'
    themeForm.theme_image_url = data.theme_image_url || ''
  }
}

const handleAvatarUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file || !user.value) return

  const fileExt = file.name.split('.').pop()
  const filePath = `${user.value.id}/avatar.${fileExt}`

  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(filePath, file, { upsert: true })

  if (uploadError) {
    console.error('Upload error:', uploadError)
    return
  }

  const { data: { publicUrl } } = supabase.storage
    .from('avatars')
    .getPublicUrl(filePath)

  profileForm.avatar_url = publicUrl
}

const handleThemeUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file || !user.value) return

  const fileExt = file.name.split('.').pop()
  const filePath = `${user.value.id}/theme.${fileExt}`

  const { error: uploadError } = await supabase.storage
    .from('theme-images')
    .upload(filePath, file, { upsert: true })

  if (uploadError) {
    console.error('Upload error:', uploadError)
    return
  }

  const { data: { publicUrl } } = supabase.storage
    .from('theme-images')
    .getPublicUrl(filePath)

  themeForm.theme_type = 'custom'
  themeForm.theme_image_url = publicUrl
}

const selectTheme = (type: 'default' | 'preset' | 'custom', imageUrl: string) => {
  themeForm.theme_type = type
  themeForm.theme_image_url = imageUrl
}

const saveProfile = async () => {
  if (!user.value) return

  savingProfile.value = true
  profileMessage.value = ''
  profileError.value = false

  try {
    const { error } = await supabase
      .from('profiles')
      .update({
        name: profileForm.name,
        avatar_url: profileForm.avatar_url,
      })
      .eq('id', user.value.id)

    if (error) throw error

    profileMessage.value = 'Profile saved successfully'
  } catch (_err) {
    profileError.value = true
    profileMessage.value = 'Failed to save profile'
  } finally {
    savingProfile.value = false
  }
}

const changePassword = async () => {
  if (!user.value) return

  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    passwordError.value = true
    passwordMessage.value = 'Passwords do not match'
    return
  }

  if (passwordForm.newPassword.length < 6) {
    passwordError.value = true
    passwordMessage.value = 'Password must be at least 6 characters'
    return
  }

  savingPassword.value = true
  passwordMessage.value = ''
  passwordError.value = false

  try {
    const { error } = await supabase.auth.updateUser({
      password: passwordForm.newPassword,
    })

    if (error) throw error

    passwordMessage.value = 'Password changed successfully'
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
  } catch (_err) {
    passwordError.value = true
    passwordMessage.value = 'Failed to change password'
  } finally {
    savingPassword.value = false
  }
}

const saveTheme = async () => {
  if (!user.value) return

  savingTheme.value = true
  themeMessage.value = ''
  themeError.value = false

  try {
    const { error } = await supabase
      .from('profiles')
      .update({
        theme_type: themeForm.theme_type,
        theme_image_url: themeForm.theme_image_url,
      })
      .eq('id', user.value.id)

    if (error) throw error

    themeMessage.value = 'Theme saved successfully'
    // Emit event to update AppLayout
    window.dispatchEvent(new CustomEvent('theme-updated'))
  } catch (_err) {
    themeError.value = true
    themeMessage.value = 'Failed to save theme'
  } finally {
    savingTheme.value = false
  }
}

onMounted(() => {
  loadProfile()
})
</script>
