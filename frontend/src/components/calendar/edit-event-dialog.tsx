'use client'

import * as React from 'react'
import { Pencil } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { EventForm } from './event-form'
import type { ContactOption } from '@/components/common/contact-selector'
import type { Event, EventCreate } from '@/types'

interface EditEventDialogProps {
  event: Event | null
  open: boolean
  onOpenChange: (open: boolean) => void
  contacts?: ContactOption[]
  onSubmit: (id: string, data: EventCreate) => void
  isLoading?: boolean
}

export function EditEventDialog({
  event,
  open,
  onOpenChange,
  contacts = [],
  onSubmit,
  isLoading = false,
}: EditEventDialogProps) {
  if (!event) return null

  const handleSubmit = (data: EventCreate) => {
    onSubmit(event.id, data)
    onOpenChange(false)
  }

  const initialValues = {
    type: event.type,
    title: event.title,
    description: event.description || '',
    date: new Date(event.date),
    time: event.time || '',
    contact_ids: event.contact_id ? [event.contact_id] : [],
    recurrence: event.recurrence,
    reminders: event.reminders?.map((r) => ({
      days_before: r.days_before,
      hours_before: r.hours_before,
    })),
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Pencil className="h-5 w-5" />
            Редактировать событие
          </DialogTitle>
          <DialogDescription>
            Измените параметры события
          </DialogDescription>
        </DialogHeader>
        <EventForm
          initialValues={initialValues}
          contacts={contacts}
          onSubmit={handleSubmit}
          onCancel={() => onOpenChange(false)}
          isLoading={isLoading}
          submitLabel="Сохранить"
        />
      </DialogContent>
    </Dialog>
  )
}
