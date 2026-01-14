/**
 * Статус сообщения
 */
export type MessageStatus = "sending" | "sent" | "delivered" | "read" | "failed"

/**
 * Тип медиа
 */
export type MediaType = "image" | "video" | "audio" | "document" | "sticker" | "location"

/**
 * Сообщение
 */
export interface Message {
  id: string
  chat_id: string
  text: string
  is_from_me: boolean
  status: MessageStatus
  timestamp: string
  media?: MessageMedia
  reply_to?: string
  is_ai_generated?: boolean
  ai_model?: string
  reactions?: MessageReaction[]
  deleted?: boolean
}

/**
 * Медиа в сообщении
 */
export interface MessageMedia {
  type: MediaType
  url: string
  thumbnail_url?: string
  mime_type?: string
  file_name?: string
  file_size?: number
  duration?: number
  width?: number
  height?: number
}

/**
 * Реакция на сообщение
 */
export interface MessageReaction {
  emoji: string
  from_me: boolean
  timestamp: string
}

/**
 * Чат
 */
export interface Chat {
  id: string
  contact_id: string
  contact_name: string
  contact_phone: string
  contact_avatar?: string
  last_message?: Message
  unread_count: number
  is_pinned: boolean
  is_muted: boolean
  is_archived: boolean
  auto_reply_enabled: boolean
  updated_at: string
}

/**
 * Чат для списка (упрощённый)
 */
export interface ChatListItem {
  id: string
  contact_id: string
  contact_name: string
  contact_phone: string
  contact_avatar?: string
  last_message_text?: string
  last_message_time?: string
  last_message_is_from_me?: boolean
  unread_count: number
  is_pinned: boolean
  is_muted: boolean
}

/**
 * Параметры для отправки сообщения
 */
export interface SendMessageParams {
  chat_id: string
  text: string
  reply_to?: string
  media?: {
    type: MediaType
    url: string
    file_name?: string
  }
}

/**
 * AI предложение ответа
 */
export interface AISuggestion {
  id: string
  text: string
  confidence: number
  style: string
}

/**
 * Фильтры чатов
 */
export interface ChatFilters {
  search?: string
  unread_only?: boolean
  archived?: boolean
}
