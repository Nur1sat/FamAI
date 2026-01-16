// AI Types

export interface AIMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  suggested_contacts?: SuggestedContact[]
  suggested_gifts?: AIGiftSuggestion[]
}

export interface SuggestedContact {
  contact_id: string
  name: string
  phone?: string
  avatar_url?: string
  relevance_score: number
  reason: string
}

export interface AIGiftSuggestion {
  id: string
  name: string
  description: string
  price_range: string
  reason: string
  link?: string
}

export interface AIConversationAnalysis {
  summary: string
  sentiment: 'positive' | 'neutral' | 'negative'
  key_topics: string[]
  action_items: string[]
}

export interface AIDailyDigest {
  date: string
  summary: string
  highlights: DigestHighlight[]
  contacts_needing_attention: ContactAttention[]
  upcoming_events: UpcomingEventDigest[]
  tasks_due: TaskDue[]
}

export interface DigestHighlight {
  type: 'message' | 'event' | 'task' | 'contact'
  title: string
  description: string
  action_url?: string
}

export interface ContactAttention {
  contact_id: string
  name: string
  days_inactive: number
  suggestion: string
}

export interface UpcomingEventDigest {
  id: string
  title: string
  date: string
  type: string
}

export interface TaskDue {
  id: string
  title: string
  due_date: string
  priority: string
}

export interface ContactAnalysis {
  contact_id: string
  communication_style: string
  interests: string[]
  relationship_strength: 'strong' | 'medium' | 'weak'
  suggestions: string[]
}
