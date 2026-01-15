"use client"

import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from "@tanstack/react-query"
import { api } from "@/lib/api"
import type {
  Chat,
  ChatListItem,
  Message,
  SendMessageParams,
  ChatFilters,
  AISuggestion,
  PaginatedResponse,
} from "@/types"

const CHATS_KEY = "chats"
const MESSAGES_KEY = "messages"

/**
 * Хук для получения списка чатов
 */
export function useChats(filters: ChatFilters = {}) {
  return useQuery({
    queryKey: [CHATS_KEY, filters],
    queryFn: async () => {
      const searchParams = new URLSearchParams()
      if (filters.search) searchParams.set("search", filters.search)
      if (filters.unread_only) searchParams.set("unread_only", "true")
      if (filters.archived) searchParams.set("archived", "true")

      const queryString = searchParams.toString()
      const endpoint = `/chats${queryString ? `?${queryString}` : ""}`

      const result = await api.get<ChatListItem[]>(endpoint)

      if (result.success) {
        return result.data
      }

      throw new Error(result.error.message)
    },
  })
}

/**
 * Хук для получения одного чата
 */
export function useChat(chatId: string | null) {
  return useQuery({
    queryKey: [CHATS_KEY, chatId],
    queryFn: async () => {
      if (!chatId) throw new Error("Chat ID not provided")

      const result = await api.get<Chat>(`/chats/${chatId}`)

      if (result.success) {
        return result.data
      }

      throw new Error(result.error.message)
    },
    enabled: !!chatId,
  })
}

/**
 * Хук для получения сообщений чата (бесконечный скролл)
 */
export function useMessages(chatId: string | null, limit: number = 50) {
  return useInfiniteQuery({
    queryKey: [MESSAGES_KEY, chatId],
    queryFn: async ({ pageParam }) => {
      if (!chatId) throw new Error("Chat ID not provided")

      const searchParams = new URLSearchParams()
      searchParams.set("limit", String(limit))
      if (pageParam) searchParams.set("before", pageParam)

      const result = await api.get<Message[]>(`/chats/${chatId}/messages?${searchParams}`)

      if (result.success) {
        return result.data
      }

      throw new Error(result.error.message)
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => {
      if (lastPage.length < limit) return undefined
      return lastPage[lastPage.length - 1]?.id
    },
    enabled: !!chatId,
  })
}

/**
 * Хук для отправки сообщения
 */
export function useSendMessage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: SendMessageParams) => {
      const result = await api.post<Message>(`/chats/${params.chat_id}/messages`, {
        text: params.text,
        reply_to: params.reply_to,
        media: params.media,
      })

      if (result.success) {
        return result.data
      }

      throw new Error(result.error.message)
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [MESSAGES_KEY, variables.chat_id] })
      queryClient.invalidateQueries({ queryKey: [CHATS_KEY] })
    },
  })
}

/**
 * Хук для пометки чата как прочитанного
 */
export function useMarkAsRead() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (chatId: string) => {
      const result = await api.post<{ success: boolean }>(`/chats/${chatId}/read`)

      if (result.success) {
        return result.data
      }

      throw new Error(result.error.message)
    },
    onSuccess: (_, chatId) => {
      queryClient.invalidateQueries({ queryKey: [CHATS_KEY] })
      queryClient.invalidateQueries({ queryKey: [CHATS_KEY, chatId] })
    },
  })
}

/**
 * Хук для закрепления чата
 */
export function usePinChat() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ chatId, pinned }: { chatId: string; pinned: boolean }) => {
      const result = await api.post<{ is_pinned: boolean }>(`/chats/${chatId}/pin`, { pinned })

      if (result.success) {
        return result.data
      }

      throw new Error(result.error.message)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CHATS_KEY] })
    },
  })
}

/**
 * Хук для заглушки чата
 */
export function useMuteChat() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ chatId, muted }: { chatId: string; muted: boolean }) => {
      const result = await api.post<{ is_muted: boolean }>(`/chats/${chatId}/mute`, { muted })

      if (result.success) {
        return result.data
      }

      throw new Error(result.error.message)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CHATS_KEY] })
    },
  })
}

/**
 * Хук для архивации чата
 */
export function useArchiveChat() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ chatId, archived }: { chatId: string; archived: boolean }) => {
      const result = await api.post<{ is_archived: boolean }>(`/chats/${chatId}/archive`, {
        archived,
      })

      if (result.success) {
        return result.data
      }

      throw new Error(result.error.message)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CHATS_KEY] })
    },
  })
}

/**
 * Хук для получения AI-предложений
 */
export function useAISuggestions(chatId: string | null, messageId: string | null) {
  return useQuery({
    queryKey: ["ai-suggestions", chatId, messageId],
    queryFn: async () => {
      if (!chatId || !messageId) throw new Error("Missing params")

      const result = await api.get<AISuggestion[]>(`/chats/${chatId}/suggest?message_id=${messageId}`)

      if (result.success) {
        return result.data
      }

      throw new Error(result.error.message)
    },
    enabled: !!chatId && !!messageId,
    staleTime: 30 * 1000, // 30 секунд
  })
}
