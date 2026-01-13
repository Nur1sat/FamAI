// Dashboard specific types

export interface DashboardStats {
  total_contacts: number
  unread_messages: number
  cold_contacts: number
  upcoming_events: number
}

export interface ActivityItem {
  id: string
  type: 'message' | 'task' | 'contact' | 'event'
  title: string
  description: string
  timestamp: string
  link?: string
  icon?: string
}

export interface DailyDigest {
  date: string
  summary: {
    total_conversations: number
    new_messages: number
    highlights: string[]
    upcoming_events: {
      date: string
      title: string
      time?: string
    }[]
    action_items: string[]
    contacts_needing_attention: {
      id: string
      name: string
      reason: string
      suggested_message?: string
    }[]
  }
  sent_at?: string
}
