'use client'

import { AlertCircle, RefreshCw, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { cn } from '@/lib/utils'

interface ErrorStateProps {
  title?: string
  message?: string
  onRetry?: () => void
  onGoHome?: () => void
  className?: string
}

export function ErrorState({
  title = 'Произошла ошибка',
  message = 'Что-то пошло не так. Попробуйте ещё раз.',
  onRetry,
  onGoHome,
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-12 text-center',
        className
      )}
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
        <AlertCircle className="h-8 w-8 text-destructive" />
      </div>
      <h3 className="mt-4 text-lg font-medium">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{message}</p>
      <div className="mt-4 flex gap-2">
        {onRetry && (
          <Button variant="outline" onClick={onRetry}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Попробовать снова
          </Button>
        )}
        {onGoHome && (
          <Button variant="ghost" onClick={onGoHome}>
            <Home className="mr-2 h-4 w-4" />
            На главную
          </Button>
        )}
      </div>
    </div>
  )
}

interface ErrorAlertProps {
  title?: string
  message: string
  onDismiss?: () => void
  className?: string
}

export function ErrorAlert({
  title = 'Ошибка',
  message,
  onDismiss,
  className,
}: ErrorAlertProps) {
  return (
    <Alert variant="destructive" className={cn('', className)}>
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription className="flex items-center justify-between">
        <span>{message}</span>
        {onDismiss && (
          <Button variant="ghost" size="sm" onClick={onDismiss}>
            Закрыть
          </Button>
        )}
      </AlertDescription>
    </Alert>
  )
}

interface ErrorPageProps {
  title?: string
  message?: string
  onRetry?: () => void
}

export function ErrorPage({
  title = 'Ошибка загрузки',
  message = 'Не удалось загрузить страницу',
  onRetry,
}: ErrorPageProps) {
  return (
    <div className="flex h-screen items-center justify-center p-4">
      <ErrorState title={title} message={message} onRetry={onRetry} />
    </div>
  )
}
