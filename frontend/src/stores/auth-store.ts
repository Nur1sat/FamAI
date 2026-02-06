"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import { api } from "@/lib/api"
import { STORAGE_KEYS } from "@/lib/constants"
import type { User, LoginRequest, RegisterRequest } from "@/types"

interface AuthState {
  user: User | null
  isLoading: boolean
  isInitialized: boolean
  error: string | null
}

interface AuthActions {
  /**
   * Вход в систему
   */
  login: (data: LoginRequest) => Promise<boolean>

  /**
   * Регистрация
   */
  register: (data: RegisterRequest) => Promise<boolean>

  /**
   * Выход из системы
   */
  logout: () => void

  /**
   * Получить данные текущего пользователя
   */
  fetchUser: () => Promise<void>

  /**
   * Инициализация (проверка токена при загрузке)
   */
  initialize: () => Promise<void>

  /**
   * Очистить ошибку
   */
  clearError: () => void

  /**
   * Сброс состояния
   */
  reset: () => void
}

type AuthStore = AuthState & AuthActions

const initialState: AuthState = {
  user: null,
  isLoading: false,
  isInitialized: false,
  error: null,
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      login: async (data: LoginRequest) => {
        set({ isLoading: true, error: null })

        try {
          const result = await api.login(data)

          if (result.success) {
            // После успешного логина получаем данные пользователя
            const userResult = await api.getMe()

            if (userResult.success) {
              set({
                user: userResult.data,
                isLoading: false,
                error: null,
              })
              return true
            } else {
              set({
                isLoading: false,
                error: userResult.error.message,
              })
              return false
            }
          } else {
            set({
              isLoading: false,
              error: result.error.message,
            })
            return false
          }
        } catch (err) {
          set({
            isLoading: false,
            error: err instanceof Error ? err.message : "Ошибка входа",
          })
          return false
        }
      },

      register: async (data: RegisterRequest) => {
        set({ isLoading: true, error: null })

        try {
          const result = await api.register(data)

          if (result.success) {
            // Auto-login after successful registration so protected routes (dashboard, WhatsApp) work immediately.
            const loginResult = await api.login({ email: data.email, password: data.password })
            if (!loginResult.success) {
              set({
                isLoading: false,
                error: loginResult.error.message,
              })
              return false
            }

            const userResult = await api.getMe()
            if (userResult.success) {
              set({
                user: userResult.data,
                isLoading: false,
                error: null,
              })
              return true
            }

            set({
              isLoading: false,
              error: userResult.error.message,
            })
            return false
          } else {
            set({
              isLoading: false,
              error: result.error.message,
            })
            return false
          }
        } catch (err) {
          set({
            isLoading: false,
            error: err instanceof Error ? err.message : "Ошибка регистрации",
          })
          return false
        }
      },

      logout: () => {
        api.logout()
        // Keep `isInitialized` true to avoid UI "reload"/spinner loops on 401-driven logouts.
        set({
          ...initialState,
          isInitialized: true,
        })
      },

      fetchUser: async () => {
        if (!api.isAuthenticated()) {
          set({ user: null })
          return
        }

        set({ isLoading: true })

        try {
          const result = await api.getMe()

          if (result.success) {
            set({
              user: result.data,
              isLoading: false,
            })
          } else {
            set({
              user: null,
              isLoading: false,
            })
          }
        } catch {
          set({
            user: null,
            isLoading: false,
          })
        }
      },

      initialize: async () => {
        if (get().isInitialized) return

        set({ isLoading: true })

        if (api.isAuthenticated()) {
          try {
            const result = await api.getMe()

            if (result.success) {
              set({
                user: result.data,
                isLoading: false,
                isInitialized: true,
              })
              return
            }
          } catch {
            // Token invalid, continue to clear state
          }
        }

        set({
          user: null,
          isLoading: false,
          isInitialized: true,
        })
      },

      clearError: () => set({ error: null }),

      reset: () => set(initialState),
    }),
    {
      name: STORAGE_KEYS.USER,
      partialize: (state) => ({ user: state.user }),
    }
  )
)

/**
 * Хук для проверки авторизации
 */
export function useIsAuthenticated(): boolean {
  const user = useAuthStore((state) => state.user)
  return !!user
}

/**
 * Хук для получения текущего пользователя
 */
export function useUser(): User | null {
  return useAuthStore((state) => state.user)
}
