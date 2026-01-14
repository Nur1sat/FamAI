'use client'

import * as React from 'react'
import { addDays, format, subDays } from 'date-fns'
import {
  EventCalendar,
  DayEvents,
  CreateEventDialog,
  EditEventDialog,
} from '@/components/calendar'
import { DatePicker, DateRangePicker } from '@/components/common'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus } from 'lucide-react'
import type { Event, EventCreate } from '@/types'
import type { ContactOption } from '@/components/common/contact-selector'

// Demo контакты
const DEMO_CONTACTS: ContactOption[] = [
  { id: 'c1', name: 'Александр Петров', phone: '+7 777 123 4567' },
  { id: 'c2', name: 'Мария Иванова', phone: '+7 777 234 5678' },
  { id: 'c3', name: 'Дмитрий Сидоров', phone: '+7 777 345 6789' },
  { id: 'c4', name: 'Елена Козлова', phone: '+7 777 456 7890' },
  { id: 'c5', name: 'Андрей Волков', phone: '+7 777 567 8901' },
]

// Demo события для тестирования
const today = new Date()
const INITIAL_EVENTS: Event[] = [
  {
    id: '1',
    user_id: 'u1',
    type: 'meeting',
    title: 'Созвон с командой',
    description: 'Еженедельный статус митинг',
    date: format(today, "yyyy-MM-dd'T'10:00:00"),
    time: '10:00',
    is_recurring: true,
    recurrence: { frequency: 'weekly', interval: 1 },
    reminders: [],
    created_at: today.toISOString(),
    updated_at: today.toISOString(),
  },
  {
    id: '2',
    user_id: 'u1',
    type: 'reminder',
    title: 'Позвонить врачу',
    date: format(today, "yyyy-MM-dd'T'15:00:00"),
    time: '15:00',
    is_recurring: false,
    reminders: [{ days_before: 1, sent: false }],
    created_at: today.toISOString(),
    updated_at: today.toISOString(),
  },
  {
    id: '3',
    user_id: 'u1',
    contact_id: 'c1',
    type: 'birthday',
    title: 'День рождения Александра',
    description: 'Не забыть подарок!',
    date: format(addDays(today, 2), "yyyy-MM-dd'T'00:00:00"),
    is_recurring: true,
    recurrence: { frequency: 'yearly', interval: 1 },
    reminders: [{ days_before: 7, sent: false }, { days_before: 1, sent: false }],
    created_at: today.toISOString(),
    updated_at: today.toISOString(),
  },
  {
    id: '4',
    user_id: 'u1',
    type: 'meeting',
    title: 'Встреча с клиентом',
    description: 'Презентация нового продукта',
    date: format(addDays(today, 2), "yyyy-MM-dd'T'14:00:00"),
    time: '14:00',
    is_recurring: false,
    reminders: [],
    created_at: today.toISOString(),
    updated_at: today.toISOString(),
  },
  {
    id: '5',
    user_id: 'u1',
    type: 'custom',
    title: 'Тренировка',
    date: format(addDays(today, 1), "yyyy-MM-dd'T'19:00:00"),
    time: '19:00',
    is_recurring: true,
    recurrence: { frequency: 'weekly', interval: 1 },
    reminders: [],
    created_at: today.toISOString(),
    updated_at: today.toISOString(),
  },
]

export default function CalendarDemoPage() {
  const [events, setEvents] = React.useState<Event[]>(INITIAL_EVENTS)
  const [selectedDate, setSelectedDate] = React.useState<Date>(today)
  const [singleDate, setSingleDate] = React.useState<Date | undefined>()
  const [dateRange, setDateRange] = React.useState<{ from?: Date; to?: Date }>({})

  // Dialog states
  const [createDialogOpen, setCreateDialogOpen] = React.useState(false)
  const [editDialogOpen, setEditDialogOpen] = React.useState(false)
  const [editingEvent, setEditingEvent] = React.useState<Event | null>(null)
  const [createDate, setCreateDate] = React.useState<Date>(today)

  // Фильтрация событий для выбранного дня
  const selectedDateStr = format(selectedDate, 'yyyy-MM-dd')
  const eventsForSelectedDate = events.filter((event) => {
    const eventDate = format(new Date(event.date), 'yyyy-MM-dd')
    return eventDate === selectedDateStr
  })

  const handleEventClick = (event: Event) => {
    console.log('Event clicked:', event)
  }

  const handleEventEdit = (event: Event) => {
    setEditingEvent(event)
    setEditDialogOpen(true)
  }

  const handleEventDelete = (event: Event) => {
    if (confirm(`Удалить "${event.title}"?`)) {
      setEvents(events.filter((e) => e.id !== event.id))
      console.log('Event deleted:', event.id)
    }
  }

  const handleAddEvent = (date: Date) => {
    setCreateDate(date)
    setCreateDialogOpen(true)
  }

  const handleCreateEvent = (data: EventCreate) => {
    const newEvent: Event = {
      ...data,
      id: `new-${Date.now()}`,
      user_id: 'u1',
      is_recurring: !!data.recurrence,
      reminders: data.reminders?.map((r) => ({ ...r, sent: false })) || [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    setEvents([...events, newEvent])
    console.log('Event created:', newEvent)
  }

  const handleUpdateEvent = (id: string, data: EventCreate) => {
    setEvents(
      events.map((e) =>
        e.id === id
          ? {
              ...e,
              ...data,
              is_recurring: !!data.recurrence,
              reminders: data.reminders?.map((r) => ({ ...r, sent: false })) || [],
              updated_at: new Date().toISOString(),
            }
          : e
      )
    )
    console.log('Event updated:', id, data)
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold md:text-3xl">Calendar Demo</h1>
            <p className="text-muted-foreground">
              Sprint 2-3 - Calendar UI + Event Forms (Frontend 2)
            </p>
          </div>
          <CreateEventDialog
            open={createDialogOpen}
            onOpenChange={setCreateDialogOpen}
            initialDate={createDate}
            contacts={DEMO_CONTACTS}
            onSubmit={handleCreateEvent}
            trigger={
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Новое событие
              </Button>
            }
          />
        </div>

        {/* Date Pickers Demo */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Date Picker компоненты</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-4">
            <div className="w-[280px]">
              <p className="mb-2 text-sm text-muted-foreground">Single Date</p>
              <DatePicker
                date={singleDate}
                onSelect={setSingleDate}
                placeholder="Выберите дату"
              />
            </div>
            <div className="w-[320px]">
              <p className="mb-2 text-sm text-muted-foreground">Date Range</p>
              <DateRangePicker
                from={dateRange.from}
                to={dateRange.to}
                onSelect={setDateRange}
                placeholder="Выберите период"
              />
            </div>
          </CardContent>
        </Card>

        {/* Main Calendar Layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Calendar */}
          <div className="lg:col-span-2">
            <Card className="p-4">
              <EventCalendar
                events={events}
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
                onMonthChange={(date) => console.log('Month changed:', date)}
              />
            </Card>
          </div>

          {/* Day Events Panel */}
          <div className="lg:col-span-1">
            <DayEvents
              date={selectedDate}
              events={eventsForSelectedDate}
              onEventClick={handleEventClick}
              onEventEdit={handleEventEdit}
              onEventDelete={handleEventDelete}
              onAddEvent={handleAddEvent}
            />
          </div>
        </div>

        {/* Edit Event Dialog */}
        <EditEventDialog
          event={editingEvent}
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
          contacts={DEMO_CONTACTS}
          onSubmit={handleUpdateEvent}
        />

        {/* Info */}
        <div className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
          <p>
            🔧 <strong>Demo Mode:</strong> События создаются/редактируются локально.
            Попробуй создать событие кнопкой или через панель дня!
          </p>
        </div>
      </div>
    </div>
  )
}
