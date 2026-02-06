"use client"

import { useEffect, type ReactNode } from "react"
import { useAuthStore } from "@/stores/auth-store"

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const initialize = useAuthStore((state) => state.initialize)
  const isInitialized = useAuthStore((state) => state.isInitialized)
  const logout = useAuthStore((state) => state.logout)

  useEffect(() => {
    initialize()
  }, [initialize])

  useEffect(() => {
    function onUnauthorized() {
      logout()
    }

    window.addEventListener("famai:unauthorized", onUnauthorized)
    return () => window.removeEventListener("famai:unauthorized", onUnauthorized)
  }, [logout])

  // Показываем loading пока не инициализировались
  if (!isInitialized) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  return <>{children}</>
}
