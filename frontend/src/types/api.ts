/**
 * Общий формат ответа API
 */
export interface ApiResponse<T> {
  success: true
  data: T
}

/**
 * Формат ответа с пагинацией
 */
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: PaginationMeta
}

/**
 * Метаданные пагинации
 */
export interface PaginationMeta {
  page: number
  per_page: number
  total: number
  total_pages: number
}

/**
 * Формат ошибки API
 */
export interface ApiError {
  success: false
  error: {
    code: ErrorCode
    message: string
    details?: Record<string, unknown>
  }
}

/**
 * Коды ошибок
 */
export type ErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR"
  | "WHATSAPP_DISCONNECTED"

/**
 * Параметры пагинации для запросов
 */
export interface PaginationParams {
  page?: number
  per_page?: number
  sort?: string
  order?: "asc" | "desc"
}

/**
 * Параметры поиска
 */
export interface SearchParams {
  search?: string
}
