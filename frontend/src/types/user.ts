/**
 * Пользователь системы
 */
export interface User {
  id: string
  email: string
  name: string
  phone?: string
  whatsapp_connected?: boolean
  settings?: UserSettings
  features?: UserFeatures
  created_at?: string
  updated_at?: string
}

/**
 * Настройки пользователя
 */
export interface UserSettings {
  language: "ru" | "en" | "kk"
  theme: "light" | "dark" | "system"
  timezone: string
  notifications: NotificationSettings
  auto_reply_global: boolean
  digest_time: string
}

/**
 * Настройки уведомлений
 */
export interface NotificationSettings {
  push: boolean
  email: boolean
  sos_call: boolean
}

/**
 * Настройки фич пользователя
 */
export interface UserFeatures {
  contacts: FeatureConfig
  chats: FeatureConfig
  calendar: FeatureConfig
  tasks: FeatureConfig
  business: FeatureConfig
  ai_assistant: FeatureConfig
  sos: FeatureConfig
  dead_man_switch: FeatureConfig
}

/**
 * Конфигурация одной фичи
 */
export interface FeatureConfig {
  enabled: boolean
  sidebar?: boolean
}

/**
 * Запрос на вход
 */
export interface LoginRequest {
  email: string
  password: string
}

/**
 * Ответ на вход
 */
export interface LoginResponse {
  access_token: string
  refresh_token: string
  token_type: "bearer"
  expires_in: number
}

/**
 * Запрос на регистрацию
 */
export interface RegisterRequest {
  email: string
  password: string
  name: string
  phone?: string
}

/**
 * Ответ на регистрацию
 */
export interface RegisterResponse {
  id: string
  email: string
  name: string
  phone?: string
  created_at: string
}

/**
 * Запрос на обновление токена
 */
export interface RefreshTokenRequest {
  refresh_token: string
}

/**
 * Ответ на обновление токена
 */
export interface RefreshTokenResponse {
  access_token: string
  expires_in: number
}
