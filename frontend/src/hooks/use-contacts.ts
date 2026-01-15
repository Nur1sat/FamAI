"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/api"
import type {
  Contact,
  ContactListItem,
  ContactCreate,
  ContactUpdate,
  ContactFilters,
  PaginatedResponse,
  PaginationParams,
} from "@/types"

const CONTACTS_KEY = "contacts"

interface UseContactsParams extends PaginationParams, ContactFilters {}

/**
 * Хук для получения списка контактов
 */
export function useContacts(params: UseContactsParams = {}) {
  return useQuery({
    queryKey: [CONTACTS_KEY, params],
    queryFn: async () => {
      const searchParams = new URLSearchParams()

      if (params.page) searchParams.set("page", String(params.page))
      if (params.per_page) searchParams.set("per_page", String(params.per_page))
      if (params.sort) searchParams.set("sort", params.sort)
      if (params.order) searchParams.set("order", params.order)
      if (params.search) searchParams.set("search", params.search)
      if (params.warmth) searchParams.set("warmth", params.warmth)
      if (params.closeness) searchParams.set("closeness", params.closeness)
      if (params.tags?.length) {
        params.tags.forEach((tag) => searchParams.append("tags", tag))
      }

      const queryString = searchParams.toString()
      const endpoint = `/contacts${queryString ? `?${queryString}` : ""}`

      const result = await api.get<PaginatedResponse<ContactListItem>["data"]>(endpoint)

      if (result.success) {
        return result as PaginatedResponse<ContactListItem>
      }

      throw new Error(result.error.message)
    },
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

      const result = await api.get<Contact>(`/contacts/${id}`)

      if (result.success) {
        return result.data
      }

      throw new Error(result.error.message)
    },
    enabled: !!id,
  })
}

/**
 * Хук для создания контакта
 */
export function useCreateContact() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: ContactCreate) => {
      const result = await api.post<Contact>("/contacts", data)

      if (result.success) {
        return result.data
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
      const result = await api.put<Contact>(`/contacts/${id}`, data)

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
 * Хук для удаления контакта
 */
export function useDeleteContact() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const result = await api.delete<{ deleted: boolean }>(`/contacts/${id}`)

      if (result.success) {
        return result.data
      }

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
  })
}
