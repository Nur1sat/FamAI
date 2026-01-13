// Contact types

export type WarmthStatus = 'green' | 'yellow' | 'red'
export type Closeness = 'close' | 'known' | 'distant'
export type RelationshipType = 'friend' | 'family' | 'colleague' | 'acquaintance' | 'other'
export type AutoReplyMode = 'off' | 'prompter' | 'auto'

export interface Birthday {
  day: number
  month: number
  year?: number
}

export interface Location {
  city?: string
  district?: string
}

export interface FamilyStatus {
  married?: boolean
  has_children?: boolean
  children_count?: number
}

export interface Warmth {
  score: number
  status: WarmthStatus
  last_interaction: string
}

export interface Debt {
  id: string
  type: 'owes_me' | 'i_owe'
  amount: number
  currency: string
  description?: string
  date: string
}

export interface AutoReply {
  enabled: boolean
  mode: AutoReplyMode
}

export interface AILearnedStyle {
  avg_message_length: number
  emoji_frequency: number
  typical_greetings: string[]
  tone: string
}

export interface Contact {
  id: string
  user_id: string
  whatsapp_id?: string
  phone: string
  name: string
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
  communication_style?: string
  taboo_topics: string[]
  warmth: Warmth
  debts: Debt[]
  auto_reply: AutoReply
  is_fraud: boolean
  fraud_suspicion: boolean
  is_paused: boolean
  pause_until?: string
  ai_learned_style?: AILearnedStyle
  created_at: string
  updated_at: string
}

export interface ContactCreate {
  name: string
  phone: string
  tags?: string[]
  relationship_type?: RelationshipType
  closeness?: Closeness
  birthday?: Birthday
  interests?: string[]
  occupation?: string
  location?: Location
  auto_reply?: AutoReply
}

export interface ContactUpdate extends Partial<ContactCreate> {
  health_notes?: string
  communication_style?: string
  taboo_topics?: string[]
}

// Cold contact for dashboard widget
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
