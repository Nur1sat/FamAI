'use client'

import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Plus, CalendarDays } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { EventCard } from './event-card'
import { cn } from '@/lib/utils'
import type { Event } from '@/types'

interface DayEventsProps {
  date: Date
  events: Event[]
  onEventClick?: (event: Event) => void
  onEventEdit?: (event: Event) => void
  onEventDelete?: (event: Event) => void
  onAddEvent?: (date: Date) => void
  isLoading?: boolean
  className?: string
}

export function DayEvents({
  date,
  events,
  onEventClick,
  onEventEdit,
  onEventDelete,
  onAddEvent,
  isLoading = false,
  className,
}: DayEventsProps) {
  const isToday = format(date, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')
  const formattedDate = format(date, 'd MMMM yyyy', { locale: ru })
  const dayOfWeek = format(date, 'EEEE', { locale: ru })

  // Сортировка по времени
  const sortedEvents = [...events].sort((a, b) => {
    if (a.time && b.time) return a.time.localeCompare(b.time)
    if (a.time) return -1
    if (b.time) return 1
    return 0
  })

  return (
    <Card className={cn('flex h-full flex-col', className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div>
          <CardTitle className="flex items-center gap-2 text-lg">
            <CalendarDays className="h-5 w-5" />
            {formattedDate}
          </CardTitle>
          <p className="text-sm text-muted-foreground capitalize">
            {dayOfWeek}
            {isToday && (
              <span className="ml-2 rounded bg-primary px-1.5 py-0.5 text-xs text-primary-foreground">
                Сегодня
              </span>
            )}
          </p>
        </div>
        {onAddEvent && (
          <Button size="sm" onClick={() => onAddEvent(date)}>
            <Plus className="mr-1 h-4 w-4" />
            Добавить
          </Button>
        )}
      </CardHeader>
      <CardContent className="flex-1 p-0">
        {isLoading ? (
          <div className="flex h-40 items-center justify-center">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : sortedEvents.length === 0 ? (
          <div className="flex h-40 flex-col items-center justify-center text-muted-foreground">
            <CalendarDays className="mb-2 h-8 w-8 opacity-50" />
            <p className="text-sm">Нет событий на этот день</p>
            {onAddEvent && (
              <Button
                variant="link"
                size="sm"
                className="mt-1"
                onClick={() => onAddEvent(date)}
              >
                Создать событие
              </Button>
            )}
          </div>
        ) : (
          <ScrollArea className="h-[400px] px-4 pb-4">
            <div className="space-y-3">
              {sortedEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onClick={onEventClick}
                  onEdit={onEventEdit}
                  onDelete={onEventDelete}
                />
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  )
}
