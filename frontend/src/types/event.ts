// Event types

export type EventType = 'birthday' | 'meeting' | 'reminder' | 'custom'
export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly'

export interface Recurrence {
  frequency: RecurrenceFrequency
  interval: number
}

export interface Reminder {
  days_before?: number
  hours_before?: number
  sent: boolean
}

export interface GiftSuggestion {
  name: string
  price_range: string
  reason: string
  link?: string
}

export interface Event {
  id: string
  user_id: string
  contact_id?: string
  type: EventType
  title: string
  description?: string
  date: string
  time?: string
  is_recurring: boolean
  recurrence?: Recurrence
  reminders: Reminder[]
  gift_suggestions?: GiftSuggestion[]
  google_calendar_id?: string
  created_at: string
  updated_at: string
}

export interface EventCreate {
  type: EventType
  title: string
  description?: string
  date: string
  time?: string
  contact_ids?: string[]
  is_recurring?: boolean
  recurrence?: Recurrence
  reminders?: Omit<Reminder, 'sent'>[]
  sync_google_calendar?: boolean
}

export interface EventUpdate extends Partial<EventCreate> {}

// For dashboard upcoming events widget
export interface UpcomingEvent {
  id: string
  type: EventType
  title: string
  date: string
  time?: string
  contact?: {
    id: string
    name: string
    avatar_url?: string
  }
}

export interface UpcomingEventsData {
  today: UpcomingEvent[]
  tomorrow: UpcomingEvent[]
  this_week: UpcomingEvent[]
}

// For birthdays widget
export interface UpcomingBirthday {
  contact_id: string
  name: string
  avatar_url?: string
  birthday: string
  days_until: number
  age_will_be?: number
}
