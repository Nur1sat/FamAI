'use client'

import { useState, useCallback } from 'react'
import type { DashboardStats, ActivityItem, ColdContact, UpcomingBirthday } from '@/types'

// TODO: Заменить на реальные API вызовы с React Query когда будет backend

// Временный хук для работы с dashboard данными
// После интеграции с backend заменить на React Query

export function useDashboardStats(): {
  stats: DashboardStats
  isLoading: boolean
  error: Error | null
  refetch: () => void
} {
  const [stats, setStats] = useState<DashboardStats>({
    total_contacts: 128,
    unread_messages: 5,
    cold_contacts: 12,
    upcoming_events: 3,
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const refetch = useCallback(() => {
    // TODO: Fetch from API
    console.log('Fetching dashboard stats...')
  }, [])

  return { stats, isLoading, error, refetch }
}

export function useDashboardActivities(): {
  activities: ActivityItem[]
  isLoading: boolean
  error: Error | null
  refetch: () => void
} {
  const [activities, setActivities] = useState<ActivityItem[]>([
    {
      id: '1',
      type: 'message',
      title: 'Новое сообщение от Мама',
      description: 'Как дела, сынок?',
      timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
      link: '/chats/1',
    },
    {
      id: '2',
      type: 'contact',
      title: 'Добавлен новый контакт',
      description: 'Арман Казыбек',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      link: '/contacts/2',
    },
    {
      id: '3',
      type: 'event',
      title: 'Создано событие',
      description: 'День рождения Саши',
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      link: '/calendar',
    },
    {
      id: '4',
      type: 'task',
      title: 'Задача выполнена',
      description: 'Подготовить отчёт',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      link: '/tasks',
    },
  ])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const refetch = useCallback(() => {
    // TODO: Fetch from API
    console.log('Fetching activities...')
  }, [])

  return { activities, isLoading, error, refetch }
}

export function useColdContacts(): {
  contacts: ColdContact[]
  isLoading: boolean
  error: Error | null
  refetch: () => void
} {
  const [contacts, setContacts] = useState<ColdContact[]>([
    {
      id: '1',
      name: 'Александр Петров',
      warmth: {
        status: 'red',
        days_inactive: 45,
        last_interaction: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
      },
      suggestion: 'Напишите о последних новостях',
    },
    {
      id: '2',
      name: 'Мария Иванова',
      warmth: {
        status: 'red',
        days_inactive: 32,
        last_interaction: new Date(Date.now() - 32 * 24 * 60 * 60 * 1000).toISOString(),
      },
      suggestion: 'Спросите как дела',
    },
    {
      id: '3',
      name: 'Дмитрий Козлов',
      warmth: {
        status: 'yellow',
        days_inactive: 28,
        last_interaction: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString(),
      },
      suggestion: 'Поздравьте с достижением',
    },
  ])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const refetch = useCallback(() => {
    // TODO: Fetch from API
    console.log('Fetching cold contacts...')
  }, [])

  return { contacts, isLoading, error, refetch }
}
