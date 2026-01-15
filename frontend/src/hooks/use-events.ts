'use client'

import { useState, useCallback } from 'react'
import type {
  Event,
  EventCreate,
  EventUpdate,
  UpcomingEventsData,
  UpcomingBirthday,
} from '@/types'

// TODO: Заменить на реальные API вызовы с React Query когда будет backend

// Временный хук для работы с событиями
// После интеграции с backend заменить на React Query

interface UseEventsOptions {
  startDate?: Date
  endDate?: Date
}

interface UseEventsReturn {
  events: Event[]
  isLoading: boolean
  error: Error | null
  refetch: () => void
}

export function useEvents(options?: UseEventsOptions): UseEventsReturn {
  // TODO: Fetch from API
  const mockEvents: Event[] = [
    {
      id: '1',
      user_id: '1',
      type: 'meeting',
      title: 'Встреча с клиентом',
      description: 'Обсуждение проекта',
      date: new Date().toISOString(),
      time: '14:00',
      is_recurring: false,
      reminders: [],
      created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '2',
      user_id: '1',
      contact_id: 'c2',
      type: 'birthday',
      title: 'День рождения Саши',
      date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      is_recurring: true,
      recurrence: { frequency: 'yearly', interval: 1 },
      reminders: [{ days_before: 7, sent: false }],
      created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '3',
      user_id: '1',
      type: 'reminder',
      title: 'Дедлайн проекта',
      description: 'Сдать финальную версию',
      date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      time: '18:00',
      is_recurring: false,
      reminders: [{ days_before: 1, sent: false }, { hours_before: 2, sent: false }],
      created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '4',
      user_id: '1',
      contact_id: 'c1',
      type: 'birthday',
      title: 'День рождения Мамы',
      date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      is_recurring: true,
      recurrence: { frequency: 'yearly', interval: 1 },
      reminders: [{ days_before: 14, sent: false }],
      gift_suggestions: [
        { name: 'Букет цветов', price_range: '2000-5000', reason: 'Классический подарок' },
      ],
      created_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ]

  // Фильтрация по датам, если указаны
  let filteredEvents = mockEvents
  if (options?.startDate || options?.endDate) {
    filteredEvents = mockEvents.filter((event) => {
      const eventDate = new Date(event.date)
      if (options.startDate && eventDate < options.startDate) return false
      if (options.endDate && eventDate > options.endDate) return false
      return true
    })
  }

  const [events] = useState<Event[]>(filteredEvents)
  const [isLoading] = useState(false)
  const [error] = useState<Error | null>(null)

  const refetch = useCallback(() => {
    // TODO: Fetch from API
    console.log('Fetching events...', options)
  }, [options])

  return { events, isLoading, error, refetch }
}

export function useEvent(id: string) {
  const [event, setEvent] = useState<Event | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  return { event, isLoading, error }
}

export function useCreateEvent() {
  const [isLoading, setIsLoading] = useState(false)

  const mutate = useCallback(async (data: EventCreate) => {
    setIsLoading(true)
    try {
      // TODO: POST to API
      console.log('Creating event:', data)
    } finally {
      setIsLoading(false)
    }
  }, [])

  return { mutate, isLoading }
}

export function useUpdateEvent() {
  const [isLoading, setIsLoading] = useState(false)

  const mutate = useCallback(async (id: string, data: EventUpdate) => {
    setIsLoading(true)
    try {
      // TODO: PUT to API
      console.log('Updating event:', id, data)
    } finally {
      setIsLoading(false)
    }
  }, [])

  return { mutate, isLoading }
}

export function useDeleteEvent() {
  const [isLoading, setIsLoading] = useState(false)

  const mutate = useCallback(async (id: string) => {
    setIsLoading(true)
    try {
      // TODO: DELETE from API
      console.log('Deleting event:', id)
    } finally {
      setIsLoading(false)
    }
  }, [])

  return { mutate, isLoading }
}

export function useUpcomingEvents(): {
  data: UpcomingEventsData | null
  isLoading: boolean
  error: Error | null
} {
  // TODO: Fetch from API
  const mockData: UpcomingEventsData = {
    today: [
      {
        id: '1',
        type: 'meeting',
        title: 'Встреча с клиентом',
        date: new Date().toISOString(),
        time: '14:00',
        contact: {
          id: 'c1',
          name: 'Арман Казыбек',
        },
      },
    ],
    tomorrow: [
      {
        id: '2',
        type: 'birthday',
        title: 'День рождения Саши',
        date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        contact: {
          id: 'c2',
          name: 'Саша',
        },
      },
    ],
    this_week: [
      {
        id: '3',
        type: 'reminder',
        title: 'Дедлайн проекта',
        date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
  }
  
  return {
    data: mockData,
    isLoading: false,
    error: null,
  }
}

export function useBirthdays(): {
  data: UpcomingBirthday[]
  isLoading: boolean
  error: Error | null
} {
  // TODO: Fetch from API
  const mockData: UpcomingBirthday[] = [
    {
      contact_id: 'c1',
      name: 'Мама',
      birthday: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      days_until: 3,
      age_will_be: 55,
    },
    {
      contact_id: 'c2',
      name: 'Саша',
      birthday: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
      days_until: 1,
      age_will_be: 25,
    },
  ]
  
  return {
    data: mockData,
    isLoading: false,
    error: null,
  }
}
