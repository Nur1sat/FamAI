"use client"

import { useState, useMemo } from "react"
import { Plus, Filter } from "lucide-react"
import { format, startOfMonth, endOfMonth } from "date-fns"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { EventCalendar, DayEvents, CreateEventDialog, EditEventDialog } from "@/components/calendar"
import { useEvents, useCreateEvent, useUpdateEvent, useDeleteEvent } from "@/hooks/use-events"
import { useContacts } from "@/hooks/use-contacts"
import type { Event, EventType, EventCreate, EventUpdate } from "@/types"

export default function CalendarPage() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [eventTypeFilter, setEventTypeFilter] = useState<EventType | "all">("all")
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [createDialogDate, setCreateDialogDate] = useState<Date | undefined>()
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<Event | null>(null)

  // Получаем события для текущего месяца
  const monthStart = startOfMonth(selectedDate)
  const monthEnd = endOfMonth(selectedDate)
  const { events, isLoading } = useEvents({
    startDate: monthStart,
    endDate: monthEnd,
  })

  // Получаем контакты для селектора
  const { data: contactsData } = useContacts({ per_page: 100 })
  const contacts = useMemo(() => {
    if (!contactsData?.items) return []
    return contactsData.items.map((contact) => ({
      id: contact.id,
      name: contact.name,
      phone: contact.phone,
      avatar_url: contact.avatar_url,
    }))
  }, [contactsData])

  // Фильтрация событий по типу
  const filteredEvents = useMemo(() => {
    if (eventTypeFilter === "all") return events
    return events.filter((event) => event.type === eventTypeFilter)
  }, [events, eventTypeFilter])

  // События для выбранного дня
  const dayEvents = useMemo(() => {
    return filteredEvents.filter((event) => {
      const eventDate = format(new Date(event.date), "yyyy-MM-dd")
      const selectedDateStr = format(selectedDate, "yyyy-MM-dd")
      return eventDate === selectedDateStr
    })
  }, [filteredEvents, selectedDate])

  const createEvent = useCreateEvent()
  const updateEvent = useUpdateEvent()
  const deleteEvent = useDeleteEvent()

  const handleCreateEvent = (data: EventCreate) => {
    createEvent.mutate(data)
  }

  const handleUpdateEvent = (id: string, data: EventCreate) => {
    updateEvent.mutate({ id, data })
    setEditDialogOpen(false)
    setEditingEvent(null)
  }

  const handleAddEvent = (date: Date) => {
    setCreateDialogDate(date)
    setCreateDialogOpen(true)
  }

  const handleEventEdit = (event: Event) => {
    setEditingEvent(event)
    setEditDialogOpen(true)
  }

  const handleEventDelete = (event: Event) => {
    if (confirm(`Удалить событие "${event.title}"?`)) {
      deleteEvent.mutate(event.id)
    }
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Календарь</h1>
          <p className="text-muted-foreground">
            Управляйте событиями, днями рождения и напоминаниями
          </p>
        </div>
        <div className="flex gap-2">
          {/* Filter */}
          <Select value={eventTypeFilter} onValueChange={(value) => setEventTypeFilter(value as EventType | "all")}>
            <SelectTrigger className="w-[180px]">
              <Filter className="mr-2 size-4" />
              <SelectValue placeholder="Все события" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Все события</SelectItem>
              <SelectItem value="birthday">🎂 Дни рождения</SelectItem>
              <SelectItem value="meeting">🤝 Встречи</SelectItem>
              <SelectItem value="reminder">⏰ Напоминания</SelectItem>
              <SelectItem value="custom">📝 Другое</SelectItem>
            </SelectContent>
          </Select>

          {/* Create Event Button */}
          <CreateEventDialog
            open={createDialogOpen}
            onOpenChange={setCreateDialogOpen}
            initialDate={createDialogDate}
            contacts={contacts}
            onSubmit={handleCreateEvent}
            isLoading={createEvent.isPending}
            trigger={
              <Button className="gap-2">
                <Plus className="size-4" />
                Создать событие
              </Button>
            }
          />
        </div>
      </div>

      {/* Calendar and Events Panel */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Calendar */}
        <div className="lg:col-span-2">
          <EventCalendar
            events={filteredEvents}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onMonthChange={(date) => {
              setSelectedDate(date)
            }}
          />
        </div>

        {/* Day Events Panel */}
        <div className="lg:col-span-1">
          <DayEvents
            date={selectedDate}
            events={dayEvents}
            onEventClick={(event) => {
              handleEventEdit(event)
            }}
            onEventEdit={handleEventEdit}
            onEventDelete={handleEventDelete}
            onAddEvent={handleAddEvent}
            isLoading={isLoading}
          />
        </div>
      </div>

      {/* Edit Event Dialog */}
      {editingEvent && (
        <EditEventDialog
          open={editDialogOpen}
          onOpenChange={(open) => {
            setEditDialogOpen(open)
            if (!open) setEditingEvent(null)
          }}
          event={editingEvent}
          contacts={contacts}
          onSubmit={handleUpdateEvent}
          isLoading={updateEvent.isPending}
        />
      )}
    </div>
  )
}
