"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/api"
import type {
  ContactListItem,
  Contact,
  ContactCreate,
  ContactUpdate,
  ContactFilters,
  PaginationParams,
} from "@/types"

const CONTACTS_KEY = "contacts"

interface UseContactsParams extends PaginationParams, ContactFilters {
  page_size?: number
}

type BackendWarmthStatus = "hot" | "warm" | "cold" | "frozen"
type BackendCloseness = "inner_circle" | "close" | "regular" | "distant"

interface BackendContact {
  id: string
  user_id: string
  name: string
  phone: string
  avatar?: string | null
  closeness: BackendCloseness
  warmth?: {
    status: BackendWarmthStatus
    last_contact_date?: string | null
    days_since_contact?: number | null
  }
  tags?: string[]
  is_paused?: boolean
  notes?: string | null
  whatsapp_id?: string | null
  created_at?: string
  updated_at?: string
}

interface BackendContactDetail extends BackendContact {
  email?: string | null
  birthday?: { day: number; month: number; year?: number | null } | null
  location?: { city?: string | null; country?: string | null; address?: string | null; timezone?: string | null } | null
  interests?: string[] | null
  debts?: any[] | null
  auto_reply?: any | null
}

interface BackendContactCreate {
  name: string
  phone: string
  email?: string
  avatar?: string
  tags?: string[]
  closeness?: BackendCloseness
}

interface BackendContactUpdate extends Partial<BackendContactCreate> {}

interface BackendContactListResponse {
  items: BackendContact[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

interface ContactsListResponse {
  items: ContactListItem[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

function mapWarmth(status?: BackendWarmthStatus): ContactListItem["warmth"] {
  switch (status) {
    case "hot":
      return { score: 90, status: "green", last_interaction: null }
    case "warm":
      return { score: 60, status: "yellow", last_interaction: null }
    case "cold":
    case "frozen":
      return { score: 20, status: "red", last_interaction: null }
    default:
      return { score: 60, status: "yellow", last_interaction: null }
  }
}

function toBackendWarmth(status: ContactFilters["warmth"] | undefined): BackendWarmthStatus | undefined {
  if (!status) return undefined
  if (status === "green") return "hot"
  if (status === "yellow") return "warm"
  return "cold"
}

function toBackendCloseness(value: ContactFilters["closeness"] | undefined): BackendCloseness | undefined {
  if (!value) return undefined
  if (value === "close") return "close"
  if (value === "known") return "regular"
  return "distant"
}

function mapCloseness(value: BackendCloseness | undefined): ContactListItem["closeness"] {
  switch (value) {
    case "inner_circle":
    case "close":
      return "close"
    case "regular":
      return "known"
    case "distant":
      return "distant"
    default:
      return "known"
  }
}

function toContactListItem(c: BackendContact): ContactListItem {
  const warmth = mapWarmth(c.warmth?.status)
  const lastInteraction = c.warmth?.last_contact_date ?? null
  return {
    id: c.id,
    name: c.name,
    phone: c.phone,
    avatar_url: c.avatar ?? undefined,
    tags: c.tags ?? [],
    closeness: mapCloseness(c.closeness),
    warmth: { ...warmth, last_interaction: lastInteraction },
    is_paused: c.is_paused,
  }
}

function toContactDetail(c: BackendContactDetail): Contact {
  const warmth = mapWarmth(c.warmth?.status)
  const lastInteraction = c.warmth?.last_contact_date ?? null

  return {
    id: c.id,
    user_id: c.user_id,
    name: c.name,
    phone: c.phone,
    whatsapp_id: c.whatsapp_id ?? undefined,
    avatar_url: c.avatar ?? undefined,
    tags: c.tags ?? [],
    relationship_type: "other",
    closeness: mapCloseness(c.closeness) || "known",
    birthday: c.birthday
      ? { day: c.birthday.day, month: c.birthday.month, year: c.birthday.year ?? undefined }
      : undefined,
    interests: c.interests ?? [],
    location: c.location ? {
      city: c.location.city ?? undefined,
      country: c.location.country ?? undefined,
      district: undefined,
    } : undefined,
    taboo_topics: [],
    warmth: { ...warmth, last_interaction: lastInteraction },
    debts: [],
    auto_reply: { enabled: false, mode: "off" },
    is_fraud: false,
    fraud_suspicion: false,
    is_paused: !!c.is_paused,
    notes: c.notes ?? undefined,
    created_at: c.created_at ?? new Date().toISOString(),
    updated_at: c.updated_at ?? new Date().toISOString(),
  }
}

/**
 * Хук для получения списка контактов
 */
export function useContacts(params: UseContactsParams = {}) {
  return useQuery({
    queryKey: [CONTACTS_KEY, params],
    queryFn: async () => {
      const searchParams = new URLSearchParams()

      if (params.page) searchParams.set("page", String(params.page))
      if (params.page_size) searchParams.set("page_size", String(params.page_size))
      if (params.per_page) searchParams.set("page_size", String(params.per_page))

      // Backend expects a single sort enum value.
      if (params.sort) {
        const sortField = params.sort
        const order = params.order || "asc"
        if (sortField === "name") searchParams.set("sort", order === "desc" ? "name_desc" : "name_asc")
        if (sortField === "created_at") searchParams.set("sort", order === "desc" ? "created_at_desc" : "created_at_asc")
        if (sortField === "last_contact") searchParams.set("sort", order === "desc" ? "last_contact_desc" : "last_contact_asc")
      }

      if (params.search) searchParams.set("search", params.search)
      const warmth = toBackendWarmth(params.warmth)
      if (warmth) searchParams.set("warmth", warmth)
      const closeness = toBackendCloseness(params.closeness)
      if (closeness) searchParams.set("closeness", closeness)
      if (params.tags?.length) {
        params.tags.forEach((tag) => searchParams.append("tags", tag))
      }

      const queryString = searchParams.toString()
      const endpoint = `/contacts${queryString ? `?${queryString}` : ""}`

      const result = await api.get<BackendContactListResponse>(endpoint)

      if (result.success) {
        const mapped: ContactsListResponse = {
          items: result.data.items.map(toContactListItem),
          total: result.data.total,
          page: result.data.page,
          page_size: result.data.page_size,
          total_pages: result.data.total_pages,
        }
        return mapped
      }

      throw new Error(result.error.message)
    },
    enabled: api.isAuthenticated(),
  })
}

/**
 * Хук для получения одного контакта
 */
export function useContact(id: string | null) {
  return useQuery({
    queryKey: [CONTACTS_KEY, id],
    queryFn: async () => {
      if (!id) throw new Error("ID not provided")

      const result = await api.get<BackendContact>(`/contacts/${id}`)
      if (result.success) return toContactListItem(result.data)

      throw new Error(result.error.message)
    },
    enabled: !!id && api.isAuthenticated(),
  })
}

export function useContactDetails(id: string | null) {
  return useQuery({
    queryKey: [CONTACTS_KEY, "detail", id],
    queryFn: async () => {
      if (!id) throw new Error("ID not provided")

      const result = await api.get<BackendContactDetail>(`/contacts/${id}`)
      if (result.success) return toContactDetail(result.data)

      throw new Error(result.error.message)
    },
    enabled: !!id && api.isAuthenticated(),
  })
}

/**
 * Хук для создания контакта
 */
export function useCreateContact() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: ContactCreate) => {
      const payload: BackendContactCreate = {
        name: data.name,
        phone: data.phone,
        tags: data.tags,
        // Best-effort: frontend uses avatar_url, backend expects avatar.
        avatar: (data as any).avatar_url,
      }
      const result = await api.post<BackendContact>("/contacts", payload)

      if (result.success) {
        return toContactListItem(result.data)
      }

      throw new Error(result.error.message)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CONTACTS_KEY] })
    },
  })
}

/**
 * Хук для обновления контакта
 */
export function useUpdateContact() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, ...data }: ContactUpdate) => {
      const payload: BackendContactUpdate = {
        name: data.name,
        phone: data.phone,
        tags: data.tags,
        avatar: (data as any).avatar_url,
      }
      const result = await api.put<BackendContact>(`/contacts/${id}`, payload)

      if (result.success) {
        return toContactListItem(result.data)
      }

      throw new Error(result.error.message)
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [CONTACTS_KEY] })
      queryClient.invalidateQueries({ queryKey: [CONTACTS_KEY, variables.id] })
    },
  })
}

/**
 * Хук для удаления контакта
 */
export function useDeleteContact() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const result = await api.delete<void>(`/contacts/${id}`)
      if (result.success) return { deleted: true }

      throw new Error(result.error.message)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CONTACTS_KEY] })
    },
  })
}

/**
 * Хук для паузы контакта
 */
export function usePauseContact() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, until }: { id: string; until?: string | null }) => {
      const result = await api.post<{ is_paused: boolean }>(`/contacts/${id}/pause`, { until })

      if (result.success) {
        return result.data
      }

      throw new Error(result.error.message)
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [CONTACTS_KEY] })
      queryClient.invalidateQueries({ queryKey: [CONTACTS_KEY, variables.id] })
    },
  })
}

/**
 * Хук для возобновления контакта
 */
export function useResumeContact() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const result = await api.post<{ is_paused: boolean }>(`/contacts/${id}/resume`)

      if (result.success) {
        return result.data
      }

      throw new Error(result.error.message)
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [CONTACTS_KEY] })
      queryClient.invalidateQueries({ queryKey: [CONTACTS_KEY, id] })
    },
  })
}

/**
 * Хук для получения "холодных" контактов
 */
export function useColdContacts() {
  return useQuery({
    queryKey: [CONTACTS_KEY, "cold"],
    queryFn: async () => {
      const result = await api.get<ContactListItem[]>("/contacts/warmth/cold")

      if (result.success) {
        return result.data
      }

      throw new Error(result.error.message)
    },
    enabled: api.isAuthenticated(),
  })
}
