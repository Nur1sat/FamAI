"use client"

import { type ReactNode } from "react"
import { useAuthGuard } from "@/lib/proxy"

interface AuthGuardProps {
  children: ReactNode
}

/**
 * Компонент-обёртка для защиты роутов
 */
export function AuthGuard({ children }: AuthGuardProps) {
  const { isLoading } = useAuthGuard()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="size-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Загрузка...</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
