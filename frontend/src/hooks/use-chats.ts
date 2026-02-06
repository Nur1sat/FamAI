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

type BackendChat = {
  id: string
  user_id: string
  contact_id: string
  contact_name: string
  contact_phone: string
  contact_avatar?: string | null
  last_message?: string | null
  last_message_at?: string | null
  last_message_type?: string | null
  last_message_is_from_me?: boolean | null
  unread_count: number
  is_pinned: boolean
  is_muted: boolean
  created_at?: string
  updated_at: string
}

type BackendChatListResponse = {
  items: BackendChat[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

type BackendMessageStatus = "pending" | "sent" | "delivered" | "read" | "failed"
type BackendMessageType = "text" | "image" | "audio" | "video" | "document" | "sticker" | "location" | "contact"
type BackendMessage = {
  id: string
  chat_id: string
  contact_id: string
  user_id: string
  content: string
  message_type: BackendMessageType
  media?: {
    url?: string | null
    mime_type?: string | null
    filename?: string | null
    size?: number | null
    duration?: number | null
    thumbnail_url?: string | null
  } | null
  is_from_me: boolean
  status: BackendMessageStatus
  timestamp: string
  whatsapp_message_id?: string | null
}

type BackendMessageListResponse = {
  items: BackendMessage[]
  total: number
  has_more: boolean
  cursor?: string | null
}

function mapChatToListItem(chat: BackendChat): ChatListItem {
  return {
    id: chat.id,
    contact_id: chat.contact_id,
    contact_name: chat.contact_name,
    contact_phone: chat.contact_phone,
    contact_avatar: chat.contact_avatar ?? undefined,
    last_message_text: chat.last_message ?? undefined,
    last_message_time: chat.last_message_at ?? undefined,
    last_message_is_from_me: chat.last_message_is_from_me ?? undefined,
    unread_count: chat.unread_count,
    is_pinned: chat.is_pinned,
    is_muted: chat.is_muted,
  }
}

function mapChatToChat(chat: BackendChat): Chat {
  return {
    id: chat.id,
    user_id: chat.user_id,
    contact_id: chat.contact_id,
    contact_name: chat.contact_name,
    contact_phone: chat.contact_phone,
    contact_avatar: chat.contact_avatar ?? undefined,
    unread_count: chat.unread_count,
    is_pinned: chat.is_pinned,
    is_muted: chat.is_muted,
    updated_at: chat.updated_at,
    created_at: chat.created_at,
    last_message: chat.last_message && chat.last_message_at ? {
      content: chat.last_message,
      timestamp: chat.last_message_at,
      is_from_me: !!chat.last_message_is_from_me,
    } : undefined,
  }
}

function mapMessageStatus(status: BackendMessageStatus): Message["status"] {
  if (status === "pending") return "sending"
  return status
}

type FrontendMessageType = NonNullable<Message["type"]>

function mapMessageType(t: BackendMessageType): FrontendMessageType {
  // Frontend doesn't currently model "contact" messages; treat as text.
  if (t === "contact") return "text"
  return t
}

function mapMessage(m: BackendMessage): Message {
  const mappedType = mapMessageType(m.message_type)
  return {
    id: m.id,
    chat_id: m.chat_id,
    contact_id: m.contact_id,
    user_id: m.user_id,
    text: m.content,
    content: m.content,
    type: mappedType,
    is_from_me: m.is_from_me,
    status: mapMessageStatus(m.status),
    timestamp: m.timestamp,
    whatsapp_message_id: m.whatsapp_message_id ?? undefined,
    media: m.media
      ? {
          type: mappedType,
          url: m.media.url || "",
          mime_type: m.media.mime_type ?? undefined,
          file_name: m.media.filename ?? undefined,
          file_size: m.media.size ?? undefined,
          duration: m.media.duration ?? undefined,
          thumbnail_url: m.media.thumbnail_url ?? undefined,
        }
      : undefined,
  }
}

/**
 * Хук для получения списка чатов
 */
export function useChats(filters: ChatFilters = {}) {
  return useQuery({
    queryKey: [CHATS_KEY, filters],
    queryFn: async () => {
      const searchParams = new URLSearchParams()
      searchParams.set("page", "1")
      searchParams.set("page_size", "50")
      if (filters.unread_only) searchParams.set("unread_only", "true")

      const queryString = searchParams.toString()
      const endpoint = `/chats${queryString ? `?${queryString}` : ""}`

      const result = await api.get<BackendChatListResponse>(endpoint)

      if (result.success) {
        let items = result.data.items.map(mapChatToListItem)
        if (filters.search) {
          const s = filters.search.toLowerCase()
          items = items.filter((c) =>
            (c.contact_name || "").toLowerCase().includes(s) ||
            (c.last_message_text || "").toLowerCase().includes(s)
          )
        }
        return items
      }

      throw new Error(result.error.message)
    },
    enabled: api.isAuthenticated(),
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

      const result = await api.get<BackendChat>(`/chats/${chatId}`)

      if (result.success) {
        return mapChatToChat(result.data)
      }

      throw new Error(result.error.message)
    },
    enabled: !!chatId && api.isAuthenticated(),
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
      if (pageParam) searchParams.set("before", pageParam as string)

      const result = await api.get<BackendMessageListResponse>(`/chats/${chatId}/messages?${searchParams}`)

      if (result.success) {
        return result.data.items.map(mapMessage)
      }

      throw new Error(result.error.message)
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => {
      if (!lastPage || lastPage.length < limit) return undefined
      // Fetch older than the oldest message we currently have
      return lastPage[0]?.timestamp
    },
    enabled: !!chatId && api.isAuthenticated(),
  })
}

/**
 * Хук для отправки сообщения
 */
export function useSendMessage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: SendMessageParams) => {
      const result = await api.post<BackendMessage>(`/chats/${params.chat_id}/messages`, {
        chat_id: params.chat_id,
        content: params.text,
        message_type: "text",
        reply_to_id: params.reply_to,
        media: params.media
          ? {
              url: params.media.url,
              filename: params.media.file_name,
            }
          : undefined,
      })

      if (result.success) {
        return mapMessage(result.data)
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
      const result = await api.post<BackendChat>(`/chats/${chatId}/read`)

      if (result.success) {
        return mapChatToChat(result.data)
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
      const endpoint = pinned ? `/chats/${chatId}/pin` : `/chats/${chatId}/unpin`
      const result = await api.post<BackendChat>(endpoint)

      if (result.success) {
        return mapChatToChat(result.data)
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
      const endpoint = muted ? `/chats/${chatId}/mute` : `/chats/${chatId}/unmute`
      const result = await api.post<BackendChat>(endpoint)

      if (result.success) {
        return mapChatToChat(result.data)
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
    enabled: !!chatId && !!messageId && api.isAuthenticated(),
    staleTime: 30 * 1000, // 30 секунд
  })
}
