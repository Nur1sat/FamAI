'use client'

import { LucideIcon, Inbox, Calendar, Users, CheckSquare, Gift, MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description?: string
  action?: {
    label: string
    onClick: () => void
  }
  secondaryAction?: {
    label: string
    onClick: () => void
  }
  className?: string
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  secondaryAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-12 text-center',
        className
      )}
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
        <Icon className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="mt-4 text-lg font-medium">{title}</h3>
      {description && (
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          {description}
        </p>
      )}
      {(action || secondaryAction) && (
        <div className="mt-4 flex gap-2">
          {action && (
            <Button onClick={action.onClick}>
              {action.label}
            </Button>
          )}
          {secondaryAction && (
            <Button variant="outline" onClick={secondaryAction.onClick}>
              {secondaryAction.label}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

// Preset Empty States
export function EmptyContacts({ onAdd }: { onAdd?: () => void }) {
  return (
    <EmptyState
      icon={Users}
      title="Нет контактов"
      description="Добавьте контакты, чтобы начать общение"
      action={onAdd ? { label: 'Добавить контакт', onClick: onAdd } : undefined}
    />
  )
}

export function EmptyEvents({ onAdd }: { onAdd?: () => void }) {
  return (
    <EmptyState
      icon={Calendar}
      title="Нет событий"
      description="Создайте событие, чтобы не забыть о важном"
      action={onAdd ? { label: 'Создать событие', onClick: onAdd } : undefined}
    />
  )
}

export function EmptyTasks({ onAdd }: { onAdd?: () => void }) {
  return (
    <EmptyState
      icon={CheckSquare}
      title="Нет задач"
      description="Добавьте задачи, чтобы отслеживать прогресс"
      action={onAdd ? { label: 'Добавить задачу', onClick: onAdd } : undefined}
    />
  )
}

export function EmptyMessages() {
  return (
    <EmptyState
      icon={MessageSquare}
      title="Нет сообщений"
      description="Начните переписку или дождитесь входящих сообщений"
    />
  )
}

export function EmptyProducts({ onAdd }: { onAdd?: () => void }) {
  return (
    <EmptyState
      icon={Gift}
      title="Нет услуг"
      description="Добавьте услуги или товары для вашего бизнеса"
      action={onAdd ? { label: 'Добавить услугу', onClick: onAdd } : undefined}
    />
  )
}
