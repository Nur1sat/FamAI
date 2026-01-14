/**
 * Chat & Message types for FamAI
 */

// Status types
export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'failed'
export type MessageType = 'text' | 'image' | 'video' | 'audio' | 'voice' | 'document' | 'sticker' | 'location'
export type ChatType = 'individual' | 'group'

/**
 * Медиа в сообщении
 */
export interface MessageMedia {
  type: MessageType
  url: string
  thumbnail_url?: string
  mime_type?: string
  file_name?: string
  file_size?: number
  duration?: number
  width?: number
  height?: number
  transcription?: string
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
 * AI анализ сообщения
 */
export interface AIAnalysis {
  sentiment: 'positive' | 'negative' | 'neutral'
  intent: string
  sos_detected: boolean
  extracted_data?: {
    mentions_debt?: boolean
    mentions_event?: boolean
    event_date?: string
  }
}

/**
 * Сообщение
 */
export interface Message {
  id: string
  user_id?: string
  chat_id: string
  contact_id?: string
  whatsapp_message_id?: string
  text?: string
  content?: string
  type?: MessageType
  is_from_me: boolean
  status?: MessageStatus
  is_read?: boolean
  timestamp: string
  media?: MessageMedia
  reply_to?: string
  is_ai_generated?: boolean
  ai_model?: string
  ai_analysis?: AIAnalysis
  reactions?: MessageReaction[]
  deleted?: boolean
  created_at?: string
}

/**
 * Последнее сообщение (для списка чатов)
 */
export interface LastMessage {
  content: string
  text?: string
  timestamp: string
  is_from_me: boolean
}

/**
 * Чат
 */
export interface Chat {
  id: string
  user_id?: string
  contact_id: string
  whatsapp_chat_id?: string
  type?: ChatType
  name?: string
  contact_name?: string
  contact_phone?: string
  contact_avatar?: string
  last_message?: LastMessage | Message
  unread_count: number
  is_pinned: boolean
  is_muted: boolean
  is_archived?: boolean
  auto_reply_enabled?: boolean
  ai_summary?: string
  created_at?: string
  updated_at: string
}

/**
 * Чат для списка (упрощённый)
 */
export interface ChatListItem {
  id: string
  contact_id: string
  contact_name?: string
  name?: string
  contact_phone?: string
  contact_avatar?: string
  avatar_url?: string
  last_message?: LastMessage
  last_message_text?: string
  last_message_time?: string
  last_message_is_from_me?: boolean
  unread_count: number
  is_pinned: boolean
  is_muted?: boolean
}

/**
 * Параметры для отправки сообщения
 */
export interface SendMessageParams {
  chat_id: string
  text: string
  reply_to?: string
  media?: {
    type: MessageType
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
