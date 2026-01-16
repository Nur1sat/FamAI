// Settings Types

export interface UserSettings {
  language: 'ru' | 'en' | 'kz'
  timezone: string
  theme: 'light' | 'dark' | 'system'
  digest_time: string
  notifications: AppNotificationSettings
}

export interface AppNotificationSettings {
  push_enabled: boolean
  email_enabled: boolean
  sms_enabled: boolean
  digest_enabled: boolean
}

export interface FeatureToggle {
  id: string
  name: string
  description: string
  enabled: boolean
  category: 'core' | 'ai' | 'business' | 'experimental'
}

export interface SOSSettings {
  enabled: boolean
  code_word: string
  contacts: SOSContact[]
  actions: SOSAction[]
}

export interface SOSContact {
  contact_id: string
  name: string
  phone: string
  notify_sms: boolean
  notify_call: boolean
}

export interface SOSAction {
  type: 'sms' | 'call' | 'location' | 'custom'
  enabled: boolean
  config?: Record<string, unknown>
}

export interface DeadManSwitch {
  enabled: boolean
  days_inactive: number
  contacts: DMSContact[]
  message: string
  last_activity?: string
}

export interface DMSContact {
  contact_id: string
  name: string
  phone: string
  email?: string
}
