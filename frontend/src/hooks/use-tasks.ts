'use client'

import { useState, useCallback } from 'react'
import type { Task, TaskStatus, TaskPriority, TaskCreate, TaskUpdate } from '@/types'

// TODO: Заменить на реальные API вызовы с React Query когда будет backend

// Demo данные
const DEMO_TASKS: Task[] = [
  {
    id: 't1',
    user_id: 'u1',
    assignee_id: 'u1',
    creator_id: 'u1',
    title: 'Разработать API контактов',
    description: 'Создать CRUD endpoints для управления контактами',
    status: 'done',
    priority: 'high',
    deadline: new Date().toISOString(),
    tags: ['backend', 'api'],
    source: { type: 'text' },
    notifications: { accepted: true, reminder_sent: false },
    work_logs: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 't2',
    user_id: 'u1',
    assignee_id: 'u1',
    creator_id: 'u1',
    title: 'Настроить WebSocket',
    description: 'Реализовать real-time обновления для чатов',
    status: 'in_progress',
    priority: 'high',
    deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    tags: ['backend', 'websocket'],
    source: { type: 'text' },
    notifications: { accepted: true, reminder_sent: false },
    work_logs: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 't3',
    user_id: 'u1',
    assignee_id: 'u1',
    creator_id: 'u1',
    title: 'Интеграция Evolution API',
    description: 'Подключить WhatsApp через Evolution API',
    status: 'todo',
    priority: 'medium',
    deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    tags: ['backend', 'whatsapp'],
    source: { type: 'text' },
    notifications: { accepted: false, reminder_sent: false },
    work_logs: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 't4',
    user_id: 'u1',
    assignee_id: 'u1',
    creator_id: 'u1',
    title: 'UI Dashboard виджеты',
    description: 'Создать компоненты для главной страницы',
    status: 'done',
    priority: 'medium',
    deadline: new Date().toISOString(),
    tags: ['frontend', 'ui'],
    source: { type: 'text' },
    notifications: { accepted: true, reminder_sent: false },
    work_logs: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 't5',
    user_id: 'u1',
    assignee_id: 'u1',
    creator_id: 'u1',
    title: 'Форма создания события',
    description: 'Диалог с выбором типа, даты, контактов',
    status: 'in_progress',
    priority: 'low',
    deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    tags: ['frontend', 'forms'],
    source: { type: 'text' },
    notifications: { accepted: true, reminder_sent: false },
    work_logs: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 't6',
    user_id: 'u1',
    assignee_id: 'u1',
    creator_id: 'u1',
    title: 'Тестирование авторизации',
    description: 'Написать тесты для JWT auth',
    status: 'todo',
    priority: 'low',
    deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    tags: ['testing'],
    source: { type: 'text' },
    notifications: { accepted: false, reminder_sent: false },
    work_logs: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 't7',
    user_id: 'u1',
    assignee_id: 'u1',
    creator_id: 'u1',
    title: 'Оптимизация запросов MongoDB',
    description: 'Добавить индексы и проверить explain',
    status: 'todo',
    priority: 'medium',
    deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    tags: ['backend', 'database'],
    source: { type: 'text' },
    notifications: { accepted: false, reminder_sent: false },
    work_logs: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

interface UseTasksOptions {
  status?: TaskStatus
  priority?: TaskPriority
}

export function useTasks(options?: UseTasksOptions) {
  const [tasks] = useState<Task[]>(DEMO_TASKS)
  const [isLoading] = useState(false)

  return {
    tasks,
    isLoading,
  }
}

export function useCreateTask() {
  const [isLoading, setIsLoading] = useState(false)

  const mutate = useCallback(async (data: TaskCreate): Promise<Task> => {
    setIsLoading(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 300))

    const newTask: Task = {
      id: `task-${Date.now()}`,
      user_id: 'u1',
      assignee_id: data.assignee_id || 'u1',
      creator_id: 'u1',
      title: data.title,
      description: data.description,
      status: data.status || 'todo',
      priority: data.priority || 'medium',
      deadline: data.deadline || data.due_date || new Date().toISOString(),
      tags: data.tags || [],
      source: { type: 'text' },
      notifications: { accepted: false, reminder_sent: false },
      work_logs: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    setIsLoading(false)
    return newTask
  }, [])

  return { mutate, isLoading }
}

export function useUpdateTask() {
  const [isLoading, setIsLoading] = useState(false)

  const updateTask = useCallback(
    async (id: string, data: TaskUpdate): Promise<Task> => {
      setIsLoading(true)
      await new Promise((resolve) => setTimeout(resolve, 200))
      setIsLoading(false)

      return {
        id,
        user_id: 'u1',
        assignee_id: data.assignee_id || 'u1',
        creator_id: 'u1',
        title: data.title || '',
        description: data.description,
        status: data.status || 'todo',
        priority: data.priority || 'medium',
        deadline: data.deadline || data.due_date || new Date().toISOString(),
        tags: data.tags || [],
        source: { type: 'text' },
        notifications: { accepted: false, reminder_sent: false },
        work_logs: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
    },
    []
  )

  return { updateTask, isLoading }
}

export function useDeleteTask() {
  const [isLoading, setIsLoading] = useState(false)

  const mutate = useCallback(async (id: string): Promise<void> => {
    setIsLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 200))
    setIsLoading(false)
  }, [])

  return { mutate, isLoading }
}

export function useUpdateTaskStatus() {
  const [isLoading, setIsLoading] = useState(false)

  const mutate = useCallback(
    async ({ taskId, status }: { taskId: string; status: TaskStatus }): Promise<void> => {
      setIsLoading(true)
      await new Promise((resolve) => setTimeout(resolve, 200))
      setIsLoading(false)
    },
    []
  )

  return { mutate, isLoading }
}
