import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase } from '../lib/supabase'

export interface ProjectShare {
  id: string
  project_id: string
  sender_id: string
  recipient_email: string
  status: 'pending' | 'accepted' | 'rejected'
  created_at: string
  project_name?: string
  project_color?: string
  sender_name?: string
}

export const useShareStore = defineStore('share', () => {
  const pendingShares = ref<ProjectShare[]>([])
  const loading = ref(false)

  const shareProject = async (projectId: string, emails: string[]) => {
    const { data: userData } = await supabase.auth.getUser()
    if (!userData.user) throw new Error('Not authenticated')

    const rows = emails.map((email) => ({
      project_id: projectId,
      sender_id: userData.user.id,
      recipient_email: email.trim().toLowerCase(),
      status: 'pending' as const,
    }))

    const { error } = await supabase.from('project_shares').insert(rows)
    if (error) throw error
  }

  const fetchPendingShares = async () => {
    loading.value = true
    try {
      const { data: userData } = await supabase.auth.getUser()
      if (!userData.user) return

      const email = userData.user.email
      if (!email) return

      const { data, error } = await supabase
        .from('project_shares')
        .select('*, projects(name, color), profiles!project_shares_sender_id_fkey(name)')
        .eq('recipient_email', email)
        .eq('status', 'pending')
        .order('created_at', { ascending: false })

      if (error) throw error

      pendingShares.value = (data || []).map((row: any) => ({
        id: row.id,
        project_id: row.project_id,
        sender_id: row.sender_id,
        recipient_email: row.recipient_email,
        status: row.status,
        created_at: row.created_at,
        project_name: row.projects?.name,
        project_color: row.projects?.color,
        sender_name: row.profiles?.name,
      }))
    } catch (err) {
      console.error('Error fetching pending shares:', err)
      pendingShares.value = []
    } finally {
      loading.value = false
    }
  }

  const acceptShare = async (shareId: string) => {
    loading.value = true
    try {
      const share = pendingShares.value.find((s) => s.id === shareId)
      if (!share) throw new Error('Share not found')

      // Fetch source project
      const { data: sourceProject, error: projectError } = await supabase
        .from('projects')
        .select('*')
        .eq('id', share.project_id)
        .maybeSingle()

      if (projectError) throw projectError
      if (!sourceProject) throw new Error('Source project not found')

      const { data: userData } = await supabase.auth.getUser()
      if (!userData.user) throw new Error('Not authenticated')

      // Clone project
      const { data: newProject, error: createError } = await supabase
        .from('projects')
        .insert({
          name: sourceProject.name,
          color: sourceProject.color,
          user_id: userData.user.id,
        })
        .select()
        .maybeSingle()

      if (createError) throw createError
      if (!newProject) throw new Error('Failed to create project copy')

      // Clone tasks
      const { data: sourceTasks, error: tasksError } = await supabase
        .from('tasks')
        .select('*')
        .eq('project_id', sourceProject.id)

      if (tasksError) throw tasksError

      const taskIdMap: Record<string, string> = {}

      if (sourceTasks && sourceTasks.length > 0) {
        const newTasks = sourceTasks.map((t: any) => ({
          project_id: newProject.id,
          title: t.title,
          description: t.description,
          priority: t.priority,
          status: t.status,
          user_id: userData.user.id,
        }))

        const { data: insertedTasks, error: insertTasksError } = await supabase
          .from('tasks')
          .insert(newTasks)
          .select()

        if (insertTasksError) throw insertTasksError

        if (insertedTasks) {
          sourceTasks.forEach((old: any, i: number) => {
            taskIdMap[old.id] = insertedTasks[i].id
          })
        }

        // Clone schedules
        const { data: sourceSchedules, error: schedulesError } = await supabase
          .from('schedules')
          .select('*')
          .in('task_id', sourceTasks.map((t: any) => t.id))

        if (schedulesError) throw schedulesError

        if (sourceSchedules && sourceSchedules.length > 0) {
          const newSchedules = sourceSchedules
            .filter((s: any) => taskIdMap[s.task_id])
            .map((s: any) => ({
              task_id: taskIdMap[s.task_id],
              start_time: s.start_time,
              end_time: s.end_time,
              location: s.location,
            }))

          if (newSchedules.length > 0) {
            const { error: insertSchedulesError } = await supabase
              .from('schedules')
              .insert(newSchedules)

            if (insertSchedulesError) throw insertSchedulesError
          }
        }
      }

      // Update share status
      const { error: updateError } = await supabase
        .from('project_shares')
        .update({ status: 'accepted' })
        .eq('id', shareId)

      if (updateError) throw updateError

      pendingShares.value = pendingShares.value.filter((s) => s.id !== shareId)
    } catch (err) {
      console.error('Error accepting share:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const rejectShare = async (shareId: string) => {
    try {
      const { error } = await supabase
        .from('project_shares')
        .update({ status: 'rejected' })
        .eq('id', shareId)

      if (error) throw error

      pendingShares.value = pendingShares.value.filter((s) => s.id !== shareId)
    } catch (err) {
      console.error('Error rejecting share:', err)
      throw err
    }
  }

  return {
    pendingShares,
    loading,
    shareProject,
    fetchPendingShares,
    acceptShare,
    rejectShare,
  }
})
