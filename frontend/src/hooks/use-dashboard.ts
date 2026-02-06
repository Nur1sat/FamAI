'use client'

import { useQuery } from '@tanstack/react-query'

import { api } from '@/lib/api'
import type { ActivityItem, ColdContact, DashboardStats } from '@/types'

interface BackendContactListResponse<T> {
  items: T[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

type BackendWarmthStatus = 'hot' | 'warm' | 'cold' | 'frozen'

interface BackendContact {
  id: string
  name: string
  phone: string
  avatar?: string | null
  warmth?: {
    status: BackendWarmthStatus
    last_contact_date?: string | null
    days_since_contact?: number | null
  }
}

const DASHBOARD_KEY = 'dashboard'

async function fetchContactsSample() {
  const result = await api.get<BackendContactListResponse<BackendContact>>('/contacts?page=1&page_size=200')
  if (!result.success) throw new Error(result.error.message)
  return result.data
}

async function fetchUnreadCount() {
  const result = await api.get<{ unread_count: number }>('/chats/unread-count')
  if (!result.success) throw new Error(result.error.message)
  return result.data.unread_count
}

async function fetchUpcomingEventsCount() {
  const result = await api.get<unknown[]>('/events/upcoming?days=7&limit=50')
  if (!result.success) throw new Error(result.error.message)
  return Array.isArray(result.data) ? result.data.length : 0
}

function computeColdContacts(contacts: BackendContact[]): ColdContact[] {
  const now = Date.now()
  const thresholdDays = 30

  const cold = contacts
    .map((c) => {
      const last = c.warmth?.last_contact_date ? new Date(c.warmth.last_contact_date).getTime() : null
      const daysInactive =
        typeof c.warmth?.days_since_contact === 'number'
          ? c.warmth.days_since_contact
          : last
            ? Math.max(0, Math.floor((now - last) / (1000 * 60 * 60 * 24)))
            : thresholdDays

      return {
        id: c.id,
        name: c.name,
        avatar_url: c.avatar ?? undefined,
        warmth: {
          status: c.warmth?.status === 'hot' ? 'green' : c.warmth?.status === 'warm' ? 'yellow' : 'red',
          days_inactive: daysInactive,
          last_interaction: c.warmth?.last_contact_date || new Date(0).toISOString(),
        },
      } satisfies ColdContact
    })
    .filter((c) => c.warmth.days_inactive >= thresholdDays)
    .sort((a, b) => b.warmth.days_inactive - a.warmth.days_inactive)
    .slice(0, 20)

  return cold
}

export function useDashboardStats(): {
  stats: DashboardStats
  isLoading: boolean
  error: Error | null
  refetch: () => void
} {
  const enabled = api.isAuthenticated()
  const contactsQuery = useQuery({
    queryKey: [DASHBOARD_KEY, 'contacts-sample'],
    queryFn: fetchContactsSample,
    enabled,
  })

  const unreadQuery = useQuery({
    queryKey: [DASHBOARD_KEY, 'unread-count'],
    queryFn: fetchUnreadCount,
    enabled,
  })

  const eventsQuery = useQuery({
    queryKey: [DASHBOARD_KEY, 'upcoming-events-count'],
    queryFn: fetchUpcomingEventsCount,
    enabled,
  })

  const totalContacts = contactsQuery.data?.total ?? 0
  const coldContacts = contactsQuery.data?.items ? computeColdContacts(contactsQuery.data.items).length : 0
  const unreadMessages = unreadQuery.data ?? 0
  const upcomingEvents = eventsQuery.data ?? 0

  const error =
    (contactsQuery.error as Error | null) ||
    (unreadQuery.error as Error | null) ||
    (eventsQuery.error as Error | null)

  return {
    stats: {
      total_contacts: totalContacts,
      unread_messages: unreadMessages,
      cold_contacts: coldContacts,
      upcoming_events: upcomingEvents,
    },
    isLoading: contactsQuery.isLoading || unreadQuery.isLoading || eventsQuery.isLoading,
    error,
    refetch: () => {
      void contactsQuery.refetch()
      void unreadQuery.refetch()
      void eventsQuery.refetch()
    },
  }
}

export function useDashboardActivities(): {
  activities: ActivityItem[]
  isLoading: boolean
  error: Error | null
  refetch: () => void
} {
  // No backend endpoint yet; return empty (real) state instead of mock data.
  return {
    activities: [],
    isLoading: false,
    error: null,
    refetch: () => {},
  }
}

export function useColdContacts(): {
  contacts: ColdContact[]
  isLoading: boolean
  error: Error | null
  refetch: () => void
} {
  const query = useQuery({
    queryKey: [DASHBOARD_KEY, 'cold-contacts'],
    queryFn: fetchContactsSample,
  })

  return {
    contacts: query.data?.items ? computeColdContacts(query.data.items) : [],
    isLoading: query.isLoading,
    error: (query.error as Error | null) || null,
    refetch: () => void query.refetch(),
  }
}
