'use client'

import { format, parseISO } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Clock, MapPin, Users, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { EVENT_TYPE_ICONS } from '@/lib/constants'
import type { Event, EventType } from '@/types'

const EVENT_TYPE_COLORS: Record<EventType, string> = {
  birthday: 'bg-pink-500/10 text-pink-500 border-pink-500/20',
  meeting: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  reminder: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
  custom: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
}

const EVENT_TYPE_LABELS: Record<EventType, string> = {
  birthday: 'День рождения',
  meeting: 'Встреча',
  reminder: 'Напоминание',
  custom: 'Событие',
}

interface EventCardProps {
  event: Event
  onClick?: (event: Event) => void
  onEdit?: (event: Event) => void
  onDelete?: (event: Event) => void
  compact?: boolean
  className?: string
}

export function EventCard({
  event,
  onClick,
  onEdit,
  onDelete,
  compact = false,
  className,
}: EventCardProps) {
  const icon = EVENT_TYPE_ICONS[event.type]
  const colorClass = EVENT_TYPE_COLORS[event.type]
  const typeLabel = EVENT_TYPE_LABELS[event.type]

  const formattedTime = event.time || (
    event.date ? format(parseISO(event.date), 'HH:mm') : null
  )

  if (compact) {
    return (
      <button
        onClick={() => onClick?.(event)}
        className={cn(
          'flex w-full items-center gap-2 rounded-md p-2 text-left transition-colors hover:bg-muted/50',
          className
        )}
      >
        <span className="text-base">{icon}</span>
        <span className="flex-1 truncate text-sm">{event.title}</span>
        {formattedTime && (
          <span className="text-xs text-muted-foreground">{formattedTime}</span>
        )}
      </button>
    )
  }

  return (
    <Card
      className={cn(
        'transition-all hover:shadow-md',
        onClick && 'cursor-pointer',
        className
      )}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-3">
            <div
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border text-lg',
                colorClass
              )}
            >
              {icon}
            </div>
            <div className="min-w-0 space-y-1">
              <button
                onClick={() => onClick?.(event)}
                className="block text-left"
              >
                <h4 className="font-medium leading-tight">{event.title}</h4>
              </button>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <Badge variant="outline" className={cn('text-xs', colorClass)}>
                  {typeLabel}
                </Badge>
                {formattedTime && (
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formattedTime}
                  </span>
                )}
                {event.is_recurring && (
                  <Badge variant="secondary" className="text-xs">
                    Повторяется
                  </Badge>
                )}
              </div>
              {event.description && (
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {event.description}
                </p>
              )}
            </div>
          </div>

          {(onEdit || onDelete) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {onEdit && (
                  <DropdownMenuItem onClick={() => onEdit(event)}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Редактировать
                  </DropdownMenuItem>
                )}
                {onDelete && (
                  <DropdownMenuItem
                    onClick={() => onDelete(event)}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Удалить
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

// Маленькая точка события для отображения в ячейке календаря
interface EventDotProps {
  type: EventType
  className?: string
}

export function EventDot({ type, className }: EventDotProps) {
  const colors: Record<EventType, string> = {
    birthday: 'bg-pink-500',
    meeting: 'bg-blue-500',
    reminder: 'bg-yellow-500',
    custom: 'bg-purple-500',
  }

  return (
    <span
      className={cn('inline-block h-1.5 w-1.5 rounded-full', colors[type], className)}
    />
  )
}
