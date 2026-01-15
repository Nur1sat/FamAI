/**
 * Contact types for FamAI
 */

// Status types
export type WarmthStatus = 'green' | 'yellow' | 'red'
export type Closeness = 'close' | 'known' | 'distant'
export type RelationshipType = 'family' | 'friend' | 'colleague' | 'client' | 'business' | 'acquaintance' | 'other'
export type CommunicationStyle = 'formal' | 'business' | 'warm' | 'friendly' | 'casual'
export type AutoReplyMode = 'off' | 'prompter' | 'auto'

/**
 * День рождения
 */
export interface Birthday {
  day: number
  month: number
  year?: number
}

/**
 * Локация
 */
export interface Location {
  city?: string
  district?: string
  country?: string
}

/**
 * Семейный статус
 */
export interface FamilyStatus {
  married?: boolean
  has_children?: boolean
  children_count?: number
}

/**
 * Теплота контакта
 */
export interface Warmth {
  score: number
  status: WarmthStatus
  last_interaction: string | null
  days_inactive?: number
}

/**
 * Долг
 */
export interface Debt {
  id: string
  type: 'owes_me' | 'i_owe'
  amount: number
  currency: string
  description?: string
  date: string
}

/**
 * Настройки автоответа
 */
export interface AutoReply {
  enabled: boolean
  mode: AutoReplyMode
}

/**
 * AI-изученный стиль
 */
export interface AILearnedStyle {
  avg_message_length?: number
  emoji_frequency?: number
  typical_greetings?: string[]
  tone?: string
}

/**
 * Контакт
 */
export interface Contact {
  id: string
  user_id: string
  name: string
  phone: string
  whatsapp_id?: string
  avatar_url?: string
  tags: string[]
  relationship_type: RelationshipType
  closeness: Closeness
  birthday?: Birthday
  interests: string[]
  social_status?: string
  occupation?: string
  location?: Location
  family_status?: FamilyStatus
  health_notes?: string
  communication_style?: CommunicationStyle
  taboo_topics: string[]
  warmth: Warmth
  debts: Debt[]
  auto_reply: AutoReply
  ai_learned_style?: AILearnedStyle
  is_fraud: boolean
  fraud_suspicion: boolean
  is_paused: boolean
  pause_until?: string
  notes?: string
  created_at: string
  updated_at: string
}

/**
 * Контакт для списка (упрощённый)
 */
export interface ContactListItem {
  id: string
  name: string
  phone: string
  avatar_url?: string
  tags: string[]
  warmth: Warmth
  closeness?: Closeness
  is_paused?: boolean
}

/**
 * Создание контакта
 */
export interface ContactCreate {
  name: string
  phone: string
  tags?: string[]
  relationship_type?: RelationshipType
  closeness?: Closeness
  birthday?: Birthday
  interests?: string[]
  social_status?: string
  occupation?: string
  location?: Location
  family_status?: FamilyStatus
  health_notes?: string
  communication_style?: CommunicationStyle
  taboo_topics?: string[]
  auto_reply?: AutoReply
  notes?: string
}

/**
 * Обновление контакта
 */
export interface ContactUpdate extends Partial<ContactCreate> {
  id: string
}

/**
 * Фильтры контактов
 */
export interface ContactFilters {
  search?: string
  tags?: string[]
  warmth?: WarmthStatus
  closeness?: Closeness
  relationship_type?: RelationshipType
}

/**
 * Параметры сортировки
 */
export interface ContactSort {
  field: 'name' | 'warmth' | 'last_interaction' | 'created_at'
  order: 'asc' | 'desc'
}

/**
 * Cold contact for dashboard widget
 */
export interface ColdContact {
  id: string
  name: string
  avatar_url?: string
  warmth: {
    status: WarmthStatus
    days_inactive: number
    last_interaction: string
  }
  suggestion?: string
}
