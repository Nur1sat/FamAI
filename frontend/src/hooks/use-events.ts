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
  const [events, setEvents] = useState<Event[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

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
  return {
    data: null,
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
  return {
    data: [],
    isLoading: false,
    error: null,
  }
}
