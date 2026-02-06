'use client'

import { useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { api } from '@/lib/api'
import type { Task, TaskCreate, TaskPriority, TaskStatus, TaskUpdate, EditableTaskStatus } from '@/types'

type BackendTaskStatus = 'new' | 'in_progress' | 'done' | 'cancelled'
type BackendTaskPriority = 'low' | 'medium' | 'high' | 'sos'

interface BackendWorkLog {
  id?: string | null
  content: string
  duration_minutes?: number | null
  created_at: string
}

interface BackendTask {
  id: string
  user_id: string
  title: string
  description?: string | null
  assignee?: { id: string; name: string; avatar?: string | null } | null
  deadline?: string | null
  priority: BackendTaskPriority
  status: BackendTaskStatus
  result_format?: string | null
  tags: string[]
  work_logs: BackendWorkLog[]
  notification_sent: boolean
  created_at: string
  updated_at: string
}

interface BackendTaskListResponse {
  items: BackendTask[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

function mapTaskStatusFromBackend(status: BackendTaskStatus): EditableTaskStatus | 'done' {
  if (status === 'new') return 'todo'
  if (status === 'in_progress') return 'in_progress'
  return 'done'
}

function mapTaskStatusToBackend(status: TaskStatus | EditableTaskStatus): BackendTaskStatus {
  if (status === 'todo') return 'new'
  if (status === 'in_progress') return 'in_progress'
  // Treat both "done" and "overdue" updates as "done" in backend.
  return 'done'
}

function toFrontendTask(t: BackendTask): Task {
  const deadline = t.deadline || t.created_at
  const baseStatus = mapTaskStatusFromBackend(t.status)
  const isOverdue = baseStatus !== 'done' && !!t.deadline && new Date(t.deadline).getTime() < Date.now()

  return {
    id: t.id,
    user_id: t.user_id,
    assignee_id: t.assignee?.id || '',
    creator_id: t.user_id,
    title: t.title,
    description: t.description || undefined,
    status: isOverdue ? 'overdue' : baseStatus,
    priority: t.priority,
    deadline,
    result_format: t.result_format || undefined,
    work_logs: (t.work_logs || []).map((w) => ({
      id: w.id || '',
      content: w.content,
      duration_minutes: w.duration_minutes ?? 0,
      timestamp: w.created_at,
    })),
    notifications: {
      accepted: true,
      reminder_sent: !!t.notification_sent,
    },
    tags: t.tags || [],
    created_at: t.created_at,
    updated_at: t.updated_at,
  }
}

interface UseTasksOptions {
  status?: TaskStatus
  priority?: TaskPriority
  page?: number
  pageSize?: number
}

export function useTasks(options?: UseTasksOptions) {
  const page = options?.page ?? 1
  const pageSize = options?.pageSize ?? 100

  const query = useQuery({
    queryKey: ['tasks', options?.status, options?.priority, page, pageSize],
    queryFn: async () => {
      const params = new URLSearchParams()
      params.set('page', String(page))
      params.set('page_size', String(pageSize))

      // Backend status values differ; only pass supported ones.
      if (options?.status && options.status !== 'overdue') {
        params.set('status', mapTaskStatusToBackend(options.status))
      }
      if (options?.priority) params.set('priority', options.priority)

      const result = await api.get<BackendTaskListResponse>(`/tasks?${params.toString()}`)
      if (!result.success) throw new Error(result.error.message)
      return result.data.items.map(toFrontendTask)
    },
    enabled: api.isAuthenticated(),
  })

  const tasks = useMemo(() => {
    const items = query.data || []
    if (options?.status !== 'overdue') return items
    return items.filter((t) => t.status === 'overdue')
  }, [query.data, options?.status])

  return {
    tasks,
    isLoading: query.isLoading,
  }
}

export function useCreateTask() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: TaskCreate): Promise<Task> => {
      const payload = {
        title: data.title,
        description: data.description,
        assignee_id: data.assignee_id,
        deadline: data.deadline || data.due_date,
        priority: data.priority,
        result_format: data.result_format,
        tags: data.tags || [],
      }

      const result = await api.post<BackendTask>('/tasks', payload)
      if (!result.success) throw new Error(result.error.message)
      return toFrontendTask(result.data)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}

export function useUpdateTask() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: TaskUpdate }): Promise<Task> => {
      const payload: Record<string, unknown> = {
        title: data.title,
        description: data.description,
        assignee_id: data.assignee_id,
        deadline: data.deadline || data.due_date,
        priority: data.priority,
        result_format: data.result_format,
        tags: data.tags,
      }
      if (data.status) payload.status = mapTaskStatusToBackend(data.status)

      const result = await api.put<BackendTask>(`/tasks/${id}`, payload)
      if (!result.success) throw new Error(result.error.message)
      return toFrontendTask(result.data)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}

export function useDeleteTask() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      const result = await api.delete<void>(`/tasks/${id}`)
      if (!result.success) throw new Error(result.error.message)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}

export function useUpdateTaskStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ taskId, status }: { taskId: string; status: TaskStatus }) => {
      const result = await api.post<BackendTask>(`/tasks/${taskId}/status`, {
        status: mapTaskStatusToBackend(status),
      })
      if (!result.success) throw new Error(result.error.message)
      return toFrontendTask(result.data)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}
