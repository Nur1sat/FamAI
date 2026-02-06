'use client'

import { useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { api } from '@/lib/api'
import type { Event, EventCreate, EventType, UpcomingBirthday, UpcomingEvent, UpcomingEventsData } from '@/types'

type BackendEventType = 'birthday' | 'meeting' | 'reminder' | 'call' | 'custom'

interface BackendEvent {
  id: string
  user_id: string
  title: string
  description?: string | null
  event_type: BackendEventType
  start_date: string
  end_date?: string | null
  all_day: boolean
  contact_ids: string[]
  contact_names: string[]
}

interface BackendEventListResponse {
  items: BackendEvent[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

interface BackendBirthday {
  contact_id: string
  contact_name: string
  contact_avatar?: string | null
  birthday_date: string
  age?: number | null
  days_until: number
}

function mapEventType(t: BackendEventType): EventType {
  if (t === 'call') return 'meeting'
  return t
}

function toFrontendEvent(e: BackendEvent): Event {
  const date = new Date(e.start_date)
  const time = e.all_day ? undefined : date.toISOString().slice(11, 16)
  return {
    id: e.id,
    user_id: e.user_id,
    contact_id: e.contact_ids?.[0],
    type: mapEventType(e.event_type),
    title: e.title,
    description: e.description || undefined,
    date: e.start_date,
    time,
    is_recurring: false,
    reminders: [],
    created_at: e.start_date,
    updated_at: e.start_date,
  }
}

export function useEvents(options?: { startDate?: Date; endDate?: Date }) {
  const start = options?.startDate?.toISOString()
  const end = options?.endDate?.toISOString()
  const query = useQuery({
    queryKey: ['events', start, end],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (start) params.set('start_date', start)
      if (end) params.set('end_date', end)
      const result = await api.get<BackendEventListResponse>(`/events?${params.toString()}`)
      if (!result.success) throw new Error(result.error.message)
      return result.data.items.map(toFrontendEvent)
    },
    enabled: api.isAuthenticated(),
  })

  return {
    events: query.data || [],
    isLoading: query.isLoading,
    error: (query.error as Error | null) || null,
    refetch: () => void query.refetch(),
  }
}

export function useCreateEvent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: EventCreate) => {
      // Map frontend -> backend
      const startDate = new Date(data.date)
      if (data.time) {
        const [hh, mm] = data.time.split(':').map((v) => Number(v))
        if (!Number.isNaN(hh) && !Number.isNaN(mm)) {
          startDate.setHours(hh, mm, 0, 0)
        }
      }
      const payload = {
        title: data.title,
        description: data.description,
        event_type: data.type,
        start_date: startDate.toISOString(),
        all_day: !data.time,
        contact_ids: data.contact_ids || [],
      }
      const result = await api.post<BackendEvent>('/events', payload)
      if (!result.success) throw new Error(result.error.message)
      return toFrontendEvent(result.data)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['events'] })
    },
  })
}

export function useUpdateEvent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: EventCreate }) => {
      const startDate = new Date(data.date)
      if (data.time) {
        const [hh, mm] = data.time.split(':').map((v) => Number(v))
        if (!Number.isNaN(hh) && !Number.isNaN(mm)) startDate.setHours(hh, mm, 0, 0)
      }
      const payload = {
        title: data.title,
        description: data.description,
        event_type: data.type,
        start_date: startDate.toISOString(),
        all_day: !data.time,
        contact_ids: data.contact_ids || [],
      }
      const result = await api.put<BackendEvent>(`/events/${id}`, payload)
      if (!result.success) throw new Error(result.error.message)
      return toFrontendEvent(result.data)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['events'] })
    },
  })
}

export function useDeleteEvent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const result = await api.delete<void>(`/events/${id}`)
      if (!result.success) throw new Error(result.error.message)
      return true
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['events'] })
    },
  })
}

export function useUpcomingEvents(): {
  data: UpcomingEventsData | null
  isLoading: boolean
  error: Error | null
} {
  const query = useQuery({
    queryKey: ['events', 'upcoming'],
    queryFn: async () => {
      const result = await api.get<BackendEvent[]>('/events/upcoming?days=14&limit=50')
      if (!result.success) throw new Error(result.error.message)
      return result.data
    },
    enabled: api.isAuthenticated(),
  })

  const data = useMemo(() => {
    if (!query.data) return null
    const today = new Date()
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    const startOfTomorrow = new Date(startOfToday.getTime() + 24 * 60 * 60 * 1000)
    const startOfNextWeek = new Date(startOfToday.getTime() + 7 * 24 * 60 * 60 * 1000)

    const mapped: UpcomingEvent[] = query.data.map((e) => {
      const dt = new Date(e.start_date)
      const time = e.all_day ? undefined : dt.toISOString().slice(11, 16)
      return {
        id: e.id,
        type: mapEventType(e.event_type),
        title: e.title,
        date: e.start_date,
        time,
        contact:
          e.contact_ids?.[0] || e.contact_names?.[0]
            ? {
                id: e.contact_ids?.[0] || '',
                name: e.contact_names?.[0] || 'Контакт',
              }
            : undefined,
      }
    })

    const buckets: UpcomingEventsData = { today: [], tomorrow: [], this_week: [] }
    for (const e of mapped) {
      const dt = new Date(e.date)
      if (dt >= startOfToday && dt < startOfTomorrow) buckets.today.push(e)
      else if (dt >= startOfTomorrow && dt < new Date(startOfTomorrow.getTime() + 24 * 60 * 60 * 1000))
        buckets.tomorrow.push(e)
      else if (dt >= startOfToday && dt < startOfNextWeek) buckets.this_week.push(e)
    }
    return buckets
  }, [query.data])

  return {
    data,
    isLoading: query.isLoading,
    error: (query.error as Error | null) || null,
  }
}

export function useBirthdays(): {
  data: UpcomingBirthday[]
  isLoading: boolean
  error: Error | null
} {
  const query = useQuery({
    queryKey: ['events', 'birthdays'],
    queryFn: async () => {
      const result = await api.get<BackendBirthday[]>('/events/birthdays?days=60')
      if (!result.success) throw new Error(result.error.message)
      return result.data
    },
    enabled: api.isAuthenticated(),
  })

  const data = useMemo(() => {
    if (!query.data) return []
    return query.data.map((b) => ({
      contact_id: b.contact_id,
      name: b.contact_name,
      avatar_url: b.contact_avatar || undefined,
      birthday: new Date(b.birthday_date).toISOString(),
      days_until: b.days_until,
      age_will_be: b.age ?? undefined,
    }))
  }, [query.data])

  return {
    data,
    isLoading: query.isLoading,
    error: (query.error as Error | null) || null,
  }
}
