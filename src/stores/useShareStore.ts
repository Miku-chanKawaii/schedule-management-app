import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase } from '../lib/supabase'

export interface PendingShare {
  id: string
  project_id: string
  project_name: string
  project_color: string | null
  sender_id: string
  sender_name: string
  created_at: string
}

export const useShareStore = defineStore('share', () => {
  const pendingShares = ref<PendingShare[]>([])
  const loading = ref(false)
  const error = ref('')

  const shareProject = async (projectId: string, recipientEmail: string): Promise<boolean> => {
    const { data, error: rpcError } = await supabase.rpc('create_project_share', {
      p_project_id: projectId,
      p_recipient_email: recipientEmail.trim().toLowerCase(),
    })

    if (rpcError) throw new Error(rpcError.message)
    return !!data
  }

  const fetchPendingShares = async () => {
    loading.value = true
    error.value = ''
    try {
      const { data, error: rpcError } = await supabase.rpc('get_pending_project_shares')

      if (rpcError) throw rpcError

      pendingShares.value = (data || []).map((row: any) => ({
        id: row.id,
        project_id: row.project_id,
        project_name: row.project_name,
        project_color: row.project_color,
        sender_id: row.sender_id,
        sender_name: row.sender_name,
        created_at: row.created_at,
      }))
    } catch (err: any) {
      console.error('Error fetching pending shares:', err)
      error.value = 'Failed to load shared projects. Please try again.'
      pendingShares.value = []
    } finally {
      loading.value = false
    }
  }

  const acceptShare = async (shareId: string): Promise<string> => {
    const { data, error: rpcError } = await supabase.rpc('accept_project_share', {
      p_share_id: shareId,
    })

    if (rpcError) throw new Error(rpcError.message)

    pendingShares.value = pendingShares.value.filter((s) => s.id !== shareId)
    return data as string
  }

  const declineShare = async (shareId: string) => {
    const { error: rpcError } = await supabase.rpc('decline_project_share', {
      p_share_id: shareId,
    })

    if (rpcError) throw new Error(rpcError.message)

    pendingShares.value = pendingShares.value.filter((s) => s.id !== shareId)
  }

  return {
    pendingShares,
    loading,
    error,
    shareProject,
    fetchPendingShares,
    acceptShare,
    declineShare,
  }
})
