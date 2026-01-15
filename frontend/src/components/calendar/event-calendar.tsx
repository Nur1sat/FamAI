'use client'

import * as React from 'react'
import { format, isSameDay, isSameMonth, startOfMonth, endOfMonth } from 'date-fns'
import { ru } from 'date-fns/locale'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Calendar } from '@/components/ui/calendar'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { EventDot } from './event-card'
import type { Event, EventType } from '@/types'

interface EventCalendarProps {
  events: Event[]
  selectedDate?: Date
  onSelectDate?: (date: Date) => void
  onMonthChange?: (date: Date) => void
  className?: string
}

export function EventCalendar({
  events,
  selectedDate,
  onSelectDate,
  onMonthChange,
  className,
}: EventCalendarProps) {
  const [month, setMonth] = React.useState<Date>(selectedDate || new Date())

  // Группировка событий по дате
  const eventsByDate = React.useMemo(() => {
    const map = new Map<string, Event[]>()
    events.forEach((event) => {
      const dateKey = format(new Date(event.date), 'yyyy-MM-dd')
      const existing = map.get(dateKey) || []
      map.set(dateKey, [...existing, event])
    })
    return map
  }, [events])

  const handleMonthChange = (newMonth: Date) => {
    setMonth(newMonth)
    onMonthChange?.(newMonth)
  }

  const handlePrevMonth = () => {
    const newMonth = new Date(month.getFullYear(), month.getMonth() - 1, 1)
    handleMonthChange(newMonth)
  }

  const handleNextMonth = () => {
    const newMonth = new Date(month.getFullYear(), month.getMonth() + 1, 1)
    handleMonthChange(newMonth)
  }

  const handleToday = () => {
    const today = new Date()
    handleMonthChange(today)
    onSelectDate?.(today)
  }

  // Кастомный компонент дня с точками событий
  const DayContent = ({ date }: { date: Date }) => {
    const dateKey = format(date, 'yyyy-MM-dd')
    const dayEvents = eventsByDate.get(dateKey) || []
    const isSelected = selectedDate && isSameDay(date, selectedDate)
    const isCurrentMonth = isSameMonth(date, month)
    const isToday = isSameDay(date, new Date())

    // Получаем уникальные типы событий для точек (макс 3)
    const eventTypes = [...new Set(dayEvents.map((e) => e.type))].slice(0, 3)

    return (
      <div className="relative flex h-full w-full flex-col items-center">
        <span
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-full text-sm',
            !isCurrentMonth && 'text-muted-foreground opacity-50',
            isToday && !isSelected && 'bg-accent',
            isSelected && 'bg-primary text-primary-foreground'
          )}
        >
          {format(date, 'd')}
        </span>
        {eventTypes.length > 0 && (
          <div className="mt-0.5 flex gap-0.5">
            {eventTypes.map((type, i) => (
              <EventDot key={`${dateKey}-${type}-${i}`} type={type as EventType} />
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className={cn('space-y-4', className)}>
      {/* Header с навигацией */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          {format(month, 'LLLL yyyy', { locale: ru })}
        </h2>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="sm" onClick={handleToday}>
            Сегодня
          </Button>
          <Button variant="outline" size="icon" onClick={handlePrevMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={handleNextMonth}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Календарь */}
      <Calendar
        mode="single"
        selected={selectedDate}
        onSelect={(date) => date && onSelectDate?.(date)}
        month={month}
        onMonthChange={setMonth}
        locale={ru}
        showOutsideDays
        className="rounded-md border p-3"
        classNames={{
          months: 'flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0',
          month: 'space-y-4 w-full',
          caption: 'hidden', // Скрываем встроенный заголовок
          caption_label: 'text-sm font-medium',
          nav: 'hidden', // Скрываем встроенную навигацию
          table: 'w-full border-collapse space-y-1',
          head_row: 'flex',
          head_cell:
            'text-muted-foreground rounded-md w-full font-normal text-[0.8rem]',
          row: 'flex w-full mt-2',
          cell: cn(
            'relative h-12 w-full p-0 text-center text-sm focus-within:relative focus-within:z-20',
            '[&:has([aria-selected])]:bg-accent/50 [&:has([aria-selected].day-outside)]:bg-accent/50',
            '[&:has([aria-selected])]:rounded-md'
          ),
          day: cn(
            'h-12 w-full p-0 font-normal',
            'hover:bg-accent hover:rounded-md',
            'focus:bg-accent focus:rounded-md'
          ),
          day_selected: '',
          day_today: '',
          day_outside: 'day-outside opacity-50',
          day_disabled: 'text-muted-foreground opacity-50',
          day_hidden: 'invisible',
        }}
        components={{
          DayContent: ({ date }) => <DayContent date={date} />,
        }}
      />

      {/* Легенда */}
      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <EventDot type="birthday" />
          <span>День рождения</span>
        </div>
        <div className="flex items-center gap-1.5">
          <EventDot type="meeting" />
          <span>Встреча</span>
        </div>
        <div className="flex items-center gap-1.5">
          <EventDot type="reminder" />
          <span>Напоминание</span>
        </div>
        <div className="flex items-center gap-1.5">
          <EventDot type="custom" />
          <span>Другое</span>
        </div>
      </div>
    </div>
  )
}
