// Базовые типы для FamAI

// API Response types
export interface ApiResponse<T> {
  success: boolean
  data: T
  meta?: PaginationMeta
}

export interface PaginationMeta {
  page: number
  per_page: number
  total: number
  total_pages: number
}

export interface ApiError {
  code: string
  message: string
  details?: Record<string, unknown>
}

// Re-export all types
export * from './contact'
export * from './event'
export * from './chat'
export * from './task'
export * from './dashboard'
export * from './ai'
export * from './business'
export * from './settings'
