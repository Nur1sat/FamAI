'use client'

import { format, parseISO } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Calendar, Clock, ChevronRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { EVENT_TYPE_ICONS } from '@/lib/constants'
import type { UpcomingEvent, UpcomingEventsData } from '@/types'

interface EventItemProps {
  event: UpcomingEvent
  onClick?: (event: UpcomingEvent) => void
}

function EventItem({ event, onClick }: EventItemProps) {
  const icon = EVENT_TYPE_ICONS[event.type]

  return (
    <button
      onClick={() => onClick?.(event)}
      className={cn(
        'flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors',
        'hover:bg-muted/50',
        onClick && 'cursor-pointer'
      )}
    >
      <span className="text-lg">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium truncate">{event.title}</p>
        {event.time && (
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            {event.time}
          </p>
        )}
      </div>
      {event.contact && (
        <Avatar className="h-6 w-6">
          <AvatarImage src={event.contact.avatar_url} />
          <AvatarFallback className="text-xs">
            {event.contact.name.charAt(0)}
          </AvatarFallback>
        </Avatar>
      )}
      <ChevronRight className="h-4 w-4 text-muted-foreground" />
    </button>
  )
}

interface EventSectionProps {
  title: string
  events: UpcomingEvent[]
  onEventClick?: (event: UpcomingEvent) => void
}

function EventSection({ title, events, onEventClick }: EventSectionProps) {
  if (events.length === 0) return null

  return (
    <div className="space-y-1">
      <h4 className="px-2 text-xs font-semibold uppercase text-muted-foreground">
        {title}
      </h4>
      {events.map((event) => (
        <EventItem key={event.id} event={event} onClick={onEventClick} />
      ))}
    </div>
  )
}

interface UpcomingEventsWidgetProps {
  data: UpcomingEventsData
  onEventClick?: (event: UpcomingEvent) => void
  onViewAll?: () => void
  className?: string
}

export function UpcomingEventsWidget({
  data,
  onEventClick,
  onViewAll,
  className,
}: UpcomingEventsWidgetProps) {
  const hasEvents =
    data.today.length > 0 ||
    data.tomorrow.length > 0 ||
    data.this_week.length > 0

  if (!hasEvents) {
    return (
      <Card className={className}>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-lg">📅 Ближайшие события</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-24 items-center justify-center text-muted-foreground">
            <p className="text-sm">Нет предстоящих событий</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg">📅 Ближайшие события</CardTitle>
        {onViewAll && (
          <button
            onClick={onViewAll}
            className="text-xs text-primary hover:underline"
          >
            Все события
          </button>
        )}
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[280px]">
          <div className="space-y-4 px-4 pb-4">
            <EventSection
              title="Сегодня"
              events={data.today}
              onEventClick={onEventClick}
            />
            <EventSection
              title="Завтра"
              events={data.tomorrow}
              onEventClick={onEventClick}
            />
            <EventSection
              title="На этой неделе"
              events={data.this_week}
              onEventClick={onEventClick}
            />
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
