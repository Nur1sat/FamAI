'use client'

import { format, parseISO } from 'date-fns'
import { ru } from 'date-fns/locale'
import {
  Calendar,
  MessageSquare,
  CheckSquare,
  User,
  AlertCircle,
  Gift,
  Clock,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import type { AIDailyDigest as DailyDigestType } from '@/types/ai'

const HIGHLIGHT_ICONS = {
  message: MessageSquare,
  event: Calendar,
  task: CheckSquare,
  contact: User,
}

interface DailyDigestProps {
  digest: DailyDigestType
  onContactClick?: (contactId: string) => void
  onEventClick?: (eventId: string) => void
  onTaskClick?: (taskId: string) => void
  className?: string
}

export function DailyDigest({
  digest,
  onContactClick,
  onEventClick,
  onTaskClick,
  className,
}: DailyDigestProps) {
  return (
    <div className={cn('space-y-4', className)}>
      {/* Summary */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            📊 Сводка дня
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {format(parseISO(digest.date), 'd MMMM yyyy', { locale: ru })}
          </p>
        </CardHeader>
        <CardContent>
          <p className="text-sm">{digest.summary}</p>
        </CardContent>
      </Card>

      {/* Highlights */}
      {digest.highlights.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Основное</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {digest.highlights.map((highlight, i) => {
              const Icon = HIGHLIGHT_ICONS[highlight.type] || AlertCircle
              return (
                <div key={i} className="flex items-start gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-medium">{highlight.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {highlight.description}
                    </p>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      )}

      {/* Contacts Needing Attention */}
      {digest.contacts_needing_attention.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertCircle className="h-4 w-4 text-yellow-500" />
              Нужно связаться
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {digest.contacts_needing_attention.map((contact) => (
              <div
                key={contact.contact_id}
                className="flex items-center justify-between"
              >
                <div>
                  <h4 className="font-medium">{contact.name}</h4>
                  <p className="text-sm text-muted-foreground">
                    {contact.days_inactive} дней без общения • {contact.suggestion}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onContactClick?.(contact.contact_id)}
                >
                  Открыть
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Upcoming Events */}
      {digest.upcoming_events.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Calendar className="h-4 w-4 text-blue-500" />
              Ближайшие события
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {digest.upcoming_events.map((event) => (
              <button
                key={event.id}
                className="flex w-full items-center justify-between rounded-lg p-2 text-left hover:bg-muted"
                onClick={() => onEventClick?.(event.id)}
              >
                <div className="flex items-center gap-2">
                  {event.type === 'birthday' ? (
                    <Gift className="h-4 w-4 text-pink-500" />
                  ) : (
                    <Calendar className="h-4 w-4" />
                  )}
                  <span>{event.title}</span>
                </div>
                <Badge variant="secondary">
                  {format(parseISO(event.date), 'd MMM', { locale: ru })}
                </Badge>
              </button>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Tasks Due */}
      {digest.tasks_due.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Clock className="h-4 w-4 text-orange-500" />
              Задачи на сегодня
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {digest.tasks_due.map((task) => (
              <button
                key={task.id}
                className="flex w-full items-center justify-between rounded-lg p-2 text-left hover:bg-muted"
                onClick={() => onTaskClick?.(task.id)}
              >
                <div className="flex items-center gap-2">
                  <CheckSquare className="h-4 w-4" />
                  <span>{task.title}</span>
                </div>
                <Badge
                  variant={task.priority === 'high' ? 'destructive' : 'secondary'}
                >
                  {task.priority === 'high' ? 'Важно' : 'Обычный'}
                </Badge>
              </button>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
