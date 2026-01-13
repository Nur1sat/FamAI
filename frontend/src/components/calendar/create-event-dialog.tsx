'use client'

import * as React from 'react'
import { CalendarPlus } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { EventForm } from './event-form'
import type { ContactOption } from '@/components/common/contact-selector'
import type { EventCreate } from '@/types'

interface CreateEventDialogProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  initialDate?: Date
  contacts?: ContactOption[]
  onSubmit: (data: EventCreate) => void
  isLoading?: boolean
  trigger?: React.ReactNode
}

export function CreateEventDialog({
  open,
  onOpenChange,
  initialDate,
  contacts = [],
  onSubmit,
  isLoading = false,
  trigger,
}: CreateEventDialogProps) {
  const [internalOpen, setInternalOpen] = React.useState(false)
  const isControlled = open !== undefined
  const isOpen = isControlled ? open : internalOpen

  const handleOpenChange = (newOpen: boolean) => {
    if (isControlled) {
      onOpenChange?.(newOpen)
    } else {
      setInternalOpen(newOpen)
    }
  }

  const handleSubmit = (data: EventCreate) => {
    onSubmit(data)
    handleOpenChange(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarPlus className="h-5 w-5" />
            Новое событие
          </DialogTitle>
          <DialogDescription>
            Создайте новое событие в календаре
          </DialogDescription>
        </DialogHeader>
        <EventForm
          initialValues={{
            date: initialDate || new Date(),
          }}
          contacts={contacts}
          onSubmit={handleSubmit}
          onCancel={() => handleOpenChange(false)}
          isLoading={isLoading}
          submitLabel="Создать"
        />
      </DialogContent>
    </Dialog>
  )
}
