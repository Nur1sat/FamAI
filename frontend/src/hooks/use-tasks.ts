'use client'

import { useState, useCallback } from 'react'
import type { Task, TaskStatus, TaskPriority, TaskCreate, TaskUpdate } from '@/types'

// TODO: Заменить на реальные API вызовы с React Query когда будет backend

// Demo данные
const DEMO_TASKS: Task[] = [
  {
    id: 't1',
    user_id: 'u1',
    title: 'Разработать API контактов',
    description: 'Создать CRUD endpoints для управления контактами',
    status: 'done',
    priority: 'high',
    due_date: new Date().toISOString(),
    tags: ['backend', 'api'],
    source: 'manual',
    notifications: { reminder: true, deadline: true },
    work_logs: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 't2',
    user_id: 'u1',
    title: 'Настроить WebSocket',
    description: 'Реализовать real-time обновления для чатов',
    status: 'in_progress',
    priority: 'high',
    due_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    tags: ['backend', 'websocket'],
    source: 'manual',
    notifications: { reminder: true, deadline: true },
    work_logs: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 't3',
    user_id: 'u1',
    title: 'Интеграция Evolution API',
    description: 'Подключить WhatsApp через Evolution API',
    status: 'todo',
    priority: 'medium',
    due_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    tags: ['backend', 'whatsapp'],
    source: 'manual',
    notifications: { reminder: true, deadline: true },
    work_logs: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 't4',
    user_id: 'u1',
    title: 'UI Dashboard виджеты',
    description: 'Создать компоненты для главной страницы',
    status: 'done',
    priority: 'medium',
    tags: ['frontend', 'ui'],
    source: 'manual',
    notifications: { reminder: false, deadline: false },
    work_logs: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 't5',
    user_id: 'u1',
    title: 'Форма создания события',
    description: 'Диалог с выбором типа, даты, контактов',
    status: 'in_progress',
    priority: 'low',
    tags: ['frontend', 'forms'],
    source: 'manual',
    notifications: { reminder: false, deadline: false },
    work_logs: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 't6',
    user_id: 'u1',
    title: 'Тестирование авторизации',
    description: 'Написать тесты для JWT auth',
    status: 'todo',
    priority: 'low',
    tags: ['testing'],
    source: 'manual',
    notifications: { reminder: false, deadline: false },
    work_logs: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 't7',
    user_id: 'u1',
    title: 'Оптимизация запросов MongoDB',
    description: 'Добавить индексы и проверить explain',
    status: 'todo',
    priority: 'medium',
    tags: ['backend', 'database'],
    source: 'manual',
    notifications: { reminder: true, deadline: false },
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
  const [tasks, setTasks] = useState<Task[]>(DEMO_TASKS)
  const [isLoading, setIsLoading] = useState(false)

  const filteredTasks = tasks.filter((task) => {
    if (options?.status && task.status !== options.status) return false
    if (options?.priority && task.priority !== options.priority) return false
    return true
  })

  const getTasksByStatus = useCallback(
    (status: TaskStatus) => tasks.filter((t) => t.status === status),
    [tasks]
  )

  return {
    tasks: filteredTasks,
    allTasks: tasks,
    setTasks,
    getTasksByStatus,
    isLoading,
  }
}

export function useCreateTask() {
  const [isLoading, setIsLoading] = useState(false)

  const createTask = useCallback(async (data: TaskCreate): Promise<Task> => {
    setIsLoading(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 300))

    const newTask: Task = {
      ...data,
      id: `task-${Date.now()}`,
      user_id: 'u1',
      status: data.status || 'todo',
      priority: data.priority || 'medium',
      tags: data.tags || [],
      source: 'manual',
      notifications: data.notifications || { reminder: false, deadline: false },
      work_logs: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    setIsLoading(false)
    return newTask
  }, [])

  return { createTask, isLoading }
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
        title: data.title || '',
        status: data.status || 'todo',
        priority: data.priority || 'medium',
        tags: data.tags || [],
        source: 'manual',
        notifications: { reminder: false, deadline: false },
        work_logs: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        ...data,
      } as Task
    },
    []
  )

  return { updateTask, isLoading }
}

export function useDeleteTask() {
  const [isLoading, setIsLoading] = useState(false)

  const deleteTask = useCallback(async (id: string): Promise<void> => {
    setIsLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 200))
    setIsLoading(false)
  }, [])

  return { deleteTask, isLoading }
}
