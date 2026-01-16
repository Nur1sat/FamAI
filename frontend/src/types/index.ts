// Re-export всех типов FamAI

// Base API types
export * from './api'

// Entity types
export * from './user'
export * from './contact'
export * from './chat'
export * from './whatsapp'
export * from './event'
export * from './task'
export * from './dashboard'

// AI types (with renamed conflicting types)
export type {
  AIMessage,
  SuggestedContact,
  AIGiftSuggestion,
  AIConversationAnalysis,
  AIDailyDigest,
  DigestHighlight,
  ContactAttention,
  UpcomingEventDigest,
  TaskDue,
  ContactAnalysis,
} from './ai'

export * from './business'

// Settings types (with renamed conflicting types)
export type {
  UserSettings as AppSettings,
  AppNotificationSettings,
  FeatureToggle,
  SOSSettings,
  SOSContact,
  SOSAction,
  DeadManSwitch,
  DMSContact,
} from './settings'
