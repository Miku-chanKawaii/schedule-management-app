<template>
  <div class="glass-card p-6">
    <div class="flex justify-between items-center mb-6">
      <div class="flex items-center gap-4">
        <h2 class="text-xl font-bold text-gray-900">Weekly Schedule</h2>
        <div class="flex gap-2">
          <button
            @click="previousWeek"
            class="p-2 hover:bg-gray-100 rounded-lg"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            @click="currentWeek"
            class="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Today
          </button>
          <button
            @click="nextWeek"
            class="p-2 hover:bg-gray-100 rounded-lg"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
        <span class="text-gray-600">
          {{ formatWeekRange(weekStart) }}
        </span>
      </div>
      <button @click="showTaskSelector = true" class="btn-primary">
        + Add to Calendar
      </button>
    </div>

    <div class="overflow-hidden border border-gray-200 rounded-lg">
      <div class="grid grid-cols-8 border-b border-gray-200">
        <div class="px-4 py-3 text-xs font-medium text-gray-500 uppercase bg-gray-50">
          Time
        </div>
        <div
          v-for="day in weekDays"
          :key="day.getTime()"
          class="px-4 py-3 text-center border-l border-gray-200"
          :class="{ 'bg-blue-50': isToday(day) }"
        >
          <div class="text-xs font-medium text-gray-500 uppercase">
            {{ format(day, 'EEE') }}
          </div>
          <div class="text-lg font-semibold text-gray-900 mt-1">
            {{ format(day, 'd') }}
          </div>
        </div>
      </div>

      <div class="grid grid-cols-8">
        <div class="border-r border-gray-200 bg-gray-50">
          <div
            v-for="hour in hours"
            :key="hour"
            class="h-20 px-4 py-2 text-xs text-gray-500 border-b border-gray-100"
          >
            {{ formatHour(hour) }}
          </div>
        </div>

        <div
          v-for="day in weekDays"
          :key="day.getTime()"
          class="relative border-l border-gray-200"
          @drop="handleDrop($event, day)"
          @dragover.prevent
        >
          <div
            v-for="hour in hours"
            :key="hour"
            class="h-20 border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
            @click="createSchedule"
          />

          <div
            v-for="schedule in getSchedulesForDay(day)"
            :key="schedule.id"
            :style="getScheduleStyle(schedule)"
            class="absolute mx-1 p-2 rounded text-sm cursor-move overflow-hidden"
            :class="getPriorityClass(getTaskPriority(schedule.task_id))"
            draggable="true"
            @dragstart="handleDragStart($event, schedule)"
            @click.stop="editSchedule(schedule)"
          >
            <div class="font-medium truncate">{{ getTaskTitle(schedule.task_id) }}</div>
            <div class="text-xs opacity-90">
              {{ formatTime(schedule.start_time) }} - {{ formatTime(schedule.end_time) }}
            </div>
            <div v-if="schedule.location" class="text-xs opacity-75 truncate">
              {{ schedule.location }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <div
      v-if="showTaskSelector"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click.self="showTaskSelector = false"
    >
      <div class="glass-modal p-6 w-full max-w-md">
        <h2 class="text-xl font-bold text-gray-900 mb-4">Select Task to Schedule</h2>
        <div class="space-y-2 max-h-96 overflow-y-auto">
          <div
            v-if="store.tasks.length === 0"
            class="text-center text-gray-500 py-4"
          >
            No tasks available. Create one first.
          </div>
          <div
            v-for="task in store.tasks"
            :key="task.id"
            class="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
            @click="selectTask(task)"
          >
            <div class="font-medium text-gray-900">{{ task.title }}</div>
            <div class="text-sm text-gray-500">{{ task.description }}</div>
          </div>
        </div>
        <button
          @click="showTaskSelector = false"
          class="btn-secondary w-full mt-4"
        >
          Cancel
        </button>
      </div>
    </div>

    <div
      v-if="showScheduleModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click.self="closeScheduleModal"
    >
      <div class="glass-modal p-6 w-full max-w-md">
        <h2 class="text-xl font-bold text-gray-900 mb-4">
          {{ scheduleForm.id ? 'Edit Schedule' : 'Create Schedule' }}
        </h2>
        <form @submit.prevent="saveSchedule">
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Task
              </label>
              <div class="p-3 bg-gray-50 rounded-lg">
                <div class="font-medium text-gray-900">{{ selectedTask?.title }}</div>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label for="start-time" class="block text-sm font-medium text-gray-700 mb-1">
                  Start Time
                </label>
                <input
                  id="start-time"
                  v-model="scheduleForm.start_time"
                  type="datetime-local"
                  required
                  class="input-field"
                />
              </div>
              <div>
                <label for="end-time" class="block text-sm font-medium text-gray-700 mb-1">
                  End Time
                </label>
                <input
                  id="end-time"
                  v-model="scheduleForm.end_time"
                  type="datetime-local"
                  required
                  class="input-field"
                />
              </div>
            </div>
            <div>
              <label for="location" class="block text-sm font-medium text-gray-700 mb-1">
                Location (optional)
              </label>
              <input
                id="location"
                v-model="scheduleForm.location"
                type="text"
                class="input-field"
                placeholder="Meeting room, office, etc."
              />
            </div>
            <div>
              <label for="reminder" class="block text-sm font-medium text-gray-700 mb-1">
                Reminder
              </label>
              <select
                id="reminder"
                v-model="scheduleForm.reminder_type"
                class="input-field"
              >
                <option v-for="option in reminderOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </option>
              </select>
            </div>
          </div>
          <div class="flex justify-end gap-3 mt-6">
            <button
              v-if="scheduleForm.id"
              type="button"
              @click="deleteScheduleHandler"
              class="btn-danger mr-auto"
            >
              Delete
            </button>
            <button
              type="button"
              @click="closeScheduleModal"
              class="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" class="btn-primary">
              {{ scheduleForm.id ? 'Update' : 'Create' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useProjectStore } from '../stores/useProjectStore'
import {
  format,
  startOfWeek,
  addDays,
  addWeeks,
  subWeeks,
  isSameDay,
  isToday,
  parseISO,
  differenceInMinutes,
} from 'date-fns'

const store = useProjectStore()

const weekStart = ref(startOfWeek(new Date(), { weekStartsOn: 0 }))
const showTaskSelector = ref(false)
const showScheduleModal = ref(false)
const selectedTask = ref<any>(null)
const draggedSchedule = ref<any>(null)

const hours = Array.from({ length: 24 }, (_, i) => i)

const weekDays = computed(() => {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStart.value, i))
})

const scheduleForm = ref({
  id: '',
  task_id: '',
  start_time: '',
  end_time: '',
  location: '',
  reminder_type: 'none',
})

const reminderOptions = [
  { value: 'none', label: 'None' },
  { value: 'at_time', label: 'At time of event' },
  { value: '5m', label: '5 minutes before' },
  { value: '10m', label: '10 minutes before' },
  { value: '15m', label: '15 minutes before' },
  { value: '30m', label: '30 minutes before' },
  { value: '1h', label: '1 hour before' },
  { value: '2h', label: '2 hours before' },
  { value: '1d', label: '1 day before' },
  { value: '2d', label: '2 days before' },
  { value: '1w', label: '1 week before' },
]

const formatWeekRange = (start: Date) => {
  const end = addDays(start, 6)
  return `${format(start, 'MMM d')} - ${format(end, 'MMM d, yyyy')}`
}

const formatHour = (hour: number) => {
  const date = new Date()
  date.setHours(hour, 0, 0, 0)
  return format(date, 'h a')
}

const formatTime = (dateString: string) => {
  return format(parseISO(dateString), 'h:mm a')
}

const previousWeek = () => {
  weekStart.value = subWeeks(weekStart.value, 1)
}

const nextWeek = () => {
  weekStart.value = addWeeks(weekStart.value, 1)
}

const currentWeek = () => {
  weekStart.value = startOfWeek(new Date(), { weekStartsOn: 0 })
}

const getSchedulesForDay = (day: Date) => {
  return store.schedules.filter((schedule) => {
    const scheduleDate = parseISO(schedule.start_time)
    return isSameDay(scheduleDate, day)
  })
}

const getTaskTitle = (taskId: string) => {
  return store.tasks.find((t) => t.id === taskId)?.title || 'Unknown'
}

const getTaskPriority = (taskId: string) => {
  return store.tasks.find((t) => t.id === taskId)?.priority || 'low'
}

const getScheduleStyle = (schedule: any) => {
  const startDate = parseISO(schedule.start_time)
  const endDate = parseISO(schedule.end_time)

  const startHour = startDate.getHours()
  const startMinute = startDate.getMinutes()
  const durationMinutes = differenceInMinutes(endDate, startDate)

  const daySchedules = store.schedules.filter((s) => {
    const sDate = parseISO(s.start_time)
    const eDate = parseISO(s.end_time)
    return (
      isSameDay(sDate, startDate) &&
      sDate.getTime() === startDate.getTime() &&
      eDate.getTime() === endDate.getTime()
    )
  })

  const index = daySchedules.findIndex((s) => s.id === schedule.id)
  const slotCount = daySchedules.length

  const top = startHour * 80 + (startMinute / 60) * 80
  const height = (durationMinutes / 60) * 80

  return {
    position: 'absolute' as const,
    top: `${top}px`,
    height: `${height}px`,
    width: `calc(100% / ${slotCount})`,
    left: `calc(${index} * 100% / ${slotCount})`,
    zIndex: 10,
  }
}

const getPriorityClass = (priority: string) => {
  if (priority === 'high') return 'bg-red-500 text-white'
  if (priority === 'medium') return 'bg-yellow-500 text-white'
  return 'bg-blue-500 text-white'
}

const selectTask = (task: any) => {
  selectedTask.value = task
  showTaskSelector.value = false
  showScheduleModal.value = true

  const now = new Date()
  const startTime = new Date(now.setMinutes(0, 0, 0))
  const endTime = new Date(startTime.getTime() + 60 * 60 * 1000)

  scheduleForm.value = {
    id: '',
    task_id: task.id,
    start_time: format(startTime, "yyyy-MM-dd'T'HH:mm"),
    end_time: format(endTime, "yyyy-MM-dd'T'HH:mm"),
    location: '',
    reminder_type: 'none',
  }
}

const createSchedule = () => {
  showTaskSelector.value = true
}

const editSchedule = (schedule: any) => {
  const task = store.tasks.find((t) => t.id === schedule.task_id)
  selectedTask.value = task
  scheduleForm.value = {
    id: schedule.id,
    task_id: schedule.task_id,
    start_time: format(parseISO(schedule.start_time), "yyyy-MM-dd'T'HH:mm"),
    end_time: format(parseISO(schedule.end_time), "yyyy-MM-dd'T'HH:mm"),
    location: schedule.location || '',
    reminder_type: schedule.reminder_type || 'none',
  }
  showScheduleModal.value = true
}

const saveSchedule = async () => {
  try {
    const scheduleData = {
      task_id: scheduleForm.value.task_id,
      start_time: new Date(scheduleForm.value.start_time).toISOString(),
      end_time: new Date(scheduleForm.value.end_time).toISOString(),
      location: scheduleForm.value.location || null,
      reminder_type: scheduleForm.value.reminder_type || 'none',
    }

    if (scheduleForm.value.id) {
      await store.updateSchedule(scheduleForm.value.id, scheduleData)
    } else {
      await store.createSchedule(scheduleData)
    }

    closeScheduleModal()
  } catch (_err) {
    alert('Failed to save schedule')
  }
}

const deleteScheduleHandler = async () => {
  if (!confirm('Are you sure you want to delete this schedule?')) return

  try {
    await store.deleteSchedule(scheduleForm.value.id)
    closeScheduleModal()
  } catch (_err) {
    alert('Failed to delete schedule')
  }
}

const handleDragStart = (event: DragEvent, schedule: any) => {
  draggedSchedule.value = schedule
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
  }
}

const handleDrop = async (event: DragEvent, day: Date) => {
  event.preventDefault()
  if (!draggedSchedule.value) return

  try {
    const rect = (event.target as HTMLElement).getBoundingClientRect()
    const y = event.clientY - rect.top
    const hour = Math.floor(y / 80)
    const minute = Math.round(((y % 80) / 80) * 60 / 15) * 15

    const oldStart = parseISO(draggedSchedule.value.start_time)
    const oldEnd = parseISO(draggedSchedule.value.end_time)
    const duration = differenceInMinutes(oldEnd, oldStart)

    const newStart = new Date(day)
    newStart.setHours(hour, minute, 0, 0)

    const newEnd = new Date(newStart.getTime() + duration * 60 * 1000)

    await store.updateSchedule(draggedSchedule.value.id, {
      start_time: newStart.toISOString(),
      end_time: newEnd.toISOString(),
    })
  } catch (_err) {
    alert('Failed to update schedule')
  }

  draggedSchedule.value = null
}

const closeScheduleModal = () => {
  showScheduleModal.value = false
  selectedTask.value = null
  scheduleForm.value = {
    id: '',
    task_id: '',
    start_time: '',
    end_time: '',
    location: '',
    reminder_type: 'none',
  }
}
</script>
