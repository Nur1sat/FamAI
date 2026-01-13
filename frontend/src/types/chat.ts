// Chat & Message types

export type MessageType = 'text' | 'image' | 'video' | 'audio' | 'voice' | 'document' | 'sticker'
export type ChatType = 'individual' | 'group'

export interface MessageMedia {
  type: MessageType
  url: string
  duration?: number
  transcription?: string
  thumbnail_url?: string
}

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

export interface Message {
  id: string
  user_id: string
  chat_id: string
  contact_id: string
  whatsapp_message_id?: string
  content: string
  type: MessageType
  media?: MessageMedia
  is_from_me: boolean
  is_read: boolean
  is_ai_generated: boolean
  ai_analysis?: AIAnalysis
  reply_to?: string
  timestamp: string
  created_at: string
}

export interface LastMessage {
  content: string
  timestamp: string
  is_from_me: boolean
}

export interface Chat {
  id: string
  user_id: string
  contact_id: string
  whatsapp_chat_id?: string
  type: ChatType
  name: string
  last_message?: LastMessage
  unread_count: number
  is_pinned: boolean
  is_muted: boolean
  ai_summary?: string
  created_at: string
  updated_at: string
}

export interface ChatListItem {
  id: string
  contact_id: string
  name: string
  avatar_url?: string
  last_message?: LastMessage
  unread_count: number
  is_pinned: boolean
}
