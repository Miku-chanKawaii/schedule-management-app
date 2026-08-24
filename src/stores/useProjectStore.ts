import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabase } from '../lib/supabase'

export interface Project {
  id: string
  name: string
  color: string
  user_id: string
  created_at: string
}

export interface Task {
  id: string
  project_id: string
  title: string
  description: string | null
  priority: 'low' | 'medium' | 'high'
  status: 'todo' | 'in_progress' | 'done'
  created_at: string
  updated_at: string
}

export interface Schedule {
  id: string
  task_id: string
  start_time: string
  end_time: string
  location: string | null
  reminder_type?: string
  reminder_sent?: boolean
  created_at?: string
}

export const useProjectStore = defineStore('project', () => {
  const currentProject = ref<Project | null>(null)
  const tasks = ref<Task[]>([])
  const schedules = ref<Schedule[]>([])

  const loadingProject = ref(false)
  const loadingTasks = ref(false)
  const loadingSchedules = ref(false)

  const tasksByStatus = computed(() => {
    const grouped: Record<string, Task[]> = {
      todo: [],
      in_progress: [],
      done: [],
    }
    tasks.value.forEach((task) => {
      grouped[task.status].push(task)
    })
    return grouped
  })

  const schedulesByTaskId = computed(() => {
    const grouped: Record<string, Schedule[]> = {}
    schedules.value.forEach((schedule) => {
      if (!grouped[schedule.task_id]) {
        grouped[schedule.task_id] = []
      }
      grouped[schedule.task_id].push(schedule)
    })
    return grouped
  })

  const fetchProject = async (projectId: string) => {
    loadingProject.value = true
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .maybeSingle()

      if (error) throw error
      currentProject.value = data
    } catch (err) {
      console.error('Error fetching project:', err)
      currentProject.value = null
    } finally {
      loadingProject.value = false
    }
  }

  const fetchTasks = async (projectId: string) => {
    loadingTasks.value = true
    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false })

      if (error) throw error
      tasks.value = data || []
    } catch (err) {
      console.error('Error fetching tasks:', err)
      tasks.value = []
    } finally {
      loadingTasks.value = false
    }
  }

  const fetchSchedules = async () => {
    loadingSchedules.value = true
    try {
      const taskIds = tasks.value.map((t) => t.id)

      if (taskIds.length === 0) {
        schedules.value = []
        return
      }

      const { data, error } = await supabase
        .from('schedules')
        .select('*')
        .in('task_id', taskIds)
        .order('start_time', { ascending: true })

      if (error) throw error
      schedules.value = data || []
    } catch (err) {
      console.error('Error fetching schedules:', err)
      schedules.value = []
    } finally {
      loadingSchedules.value = false
    }
  }

  const createTask = async (taskData: Omit<Task, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .insert(taskData)
        .select()

      if (error) throw error
      if (data && data.length > 0) {
        tasks.value.unshift(data[0])
        return data[0]
      }
    } catch (err) {
      console.error('Error creating task:', err)
      throw err
    }
  }

  const updateTaskStatus = async (taskId: string, status: Task['status']) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ status })
        .eq('id', taskId)

      if (error) throw error

      const taskIndex = tasks.value.findIndex((t) => t.id === taskId)
      if (taskIndex !== -1) {
        tasks.value[taskIndex].status = status
      }
    } catch (err) {
      console.error('Error updating task status:', err)
      throw err
    }
  }

  const deleteTask = async (taskId: string) => {
    try {
      const { error } = await supabase.from('tasks').delete().eq('id', taskId)

      if (error) throw error

      tasks.value = tasks.value.filter((t) => t.id !== taskId)
      schedules.value = schedules.value.filter((s) => s.task_id !== taskId)
    } catch (err) {
      console.error('Error deleting task:', err)
      throw err
    }
  }

  const createSchedule = async (scheduleData: Omit<Schedule, 'id' | 'created_at'>) => {
    try {
      const { data, error } = await supabase
        .from('schedules')
        .insert(scheduleData)
        .select()

      if (error) throw error
      if (data && data.length > 0) {
        schedules.value.push(data[0])
        return data[0]
      }
    } catch (err) {
      console.error('Error creating schedule:', err)
      throw err
    }
  }

  const updateSchedule = async (scheduleId: string, scheduleData: Partial<Schedule>) => {
    try {
      const { data, error } = await supabase
        .from('schedules')
        .update(scheduleData)
        .eq('id', scheduleId)
        .select()

      if (error) throw error

      const scheduleIndex = schedules.value.findIndex((s) => s.id === scheduleId)
      if (scheduleIndex !== -1 && data && data.length > 0) {
        schedules.value[scheduleIndex] = data[0]
      }
    } catch (err) {
      console.error('Error updating schedule:', err)
      throw err
    }
  }

  const deleteSchedule = async (scheduleId: string) => {
    try {
      const { error } = await supabase.from('schedules').delete().eq('id', scheduleId)

      if (error) throw error

      schedules.value = schedules.value.filter((s) => s.id !== scheduleId)
    } catch (err) {
      console.error('Error deleting schedule:', err)
      throw err
    }
  }

  const fetchAllTasks = async () => {
    loadingTasks.value = true
    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      tasks.value = data || []
    } catch (err) {
      console.error('Error fetching all tasks:', err)
      tasks.value = []
    } finally {
      loadingTasks.value = false
    }
  }

  const fetchAllSchedules = async () => {
    loadingSchedules.value = true
    try {
      const { data, error } = await supabase
        .from('schedules')
        .select('*')
        .order('start_time', { ascending: true })

      if (error) throw error
      schedules.value = data || []
    } catch (err) {
      console.error('Error fetching all schedules:', err)
      schedules.value = []
    } finally {
      loadingSchedules.value = false
    }
  }

  const reset = () => {
    currentProject.value = null
    tasks.value = []
    schedules.value = []
  }

  return {
    currentProject,
    tasks,
    schedules,
    tasksByStatus,
    schedulesByTaskId,
    loadingProject,
    loadingTasks,
    loadingSchedules,
    fetchProject,
    fetchTasks,
    fetchSchedules,
    fetchAllTasks,
    fetchAllSchedules,
    createTask,
    updateTaskStatus,
    deleteTask,
    createSchedule,
    updateSchedule,
    deleteSchedule,
    reset,
  }
})
