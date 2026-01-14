'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format } from 'date-fns'
import { CalendarIcon, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { DatePicker } from '@/components/common/date-picker'
import { ContactSelector, type ContactOption } from '@/components/common/contact-selector'
import { RecurrenceSelector } from './recurrence-selector'
import { ReminderSettings } from './reminder-settings'
import { cn } from '@/lib/utils'
import { EVENT_TYPE_ICONS } from '@/lib/constants'
import type { EventType, EventCreate, Recurrence, Reminder } from '@/types'

const EVENT_TYPES: { value: EventType; label: string }[] = [
  { value: 'meeting', label: 'Встреча' },
  { value: 'birthday', label: 'День рождения' },
  { value: 'reminder', label: 'Напоминание' },
  { value: 'custom', label: 'Другое' },
]

const eventFormSchema = z.object({
  type: z.enum(['meeting', 'birthday', 'reminder', 'custom']),
  title: z.string().min(1, 'Введите название'),
  description: z.string().optional(),
  date: z.date({ required_error: 'Выберите дату' }),
  time: z.string().optional(),
  contact_ids: z.array(z.string()).optional(),
  recurrence: z
    .object({
      frequency: z.enum(['daily', 'weekly', 'monthly', 'yearly']),
      interval: z.number().min(1),
    })
    .optional(),
  reminders: z
    .array(
      z.object({
        days_before: z.number().optional(),
        hours_before: z.number().optional(),
      })
    )
    .optional(),
})

type EventFormValues = z.infer<typeof eventFormSchema>

interface EventFormProps {
  initialValues?: Partial<EventFormValues>
  contacts?: ContactOption[]
  onSubmit: (data: EventCreate) => void
  onCancel?: () => void
  isLoading?: boolean
  submitLabel?: string
  className?: string
}

export function EventForm({
  initialValues,
  contacts = [],
  onSubmit,
  onCancel,
  isLoading = false,
  submitLabel = 'Сохранить',
  className,
}: EventFormProps) {
  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      type: initialValues?.type || 'meeting',
      title: initialValues?.title || '',
      description: initialValues?.description || '',
      date: initialValues?.date || new Date(),
      time: initialValues?.time || '',
      contact_ids: initialValues?.contact_ids || [],
      recurrence: initialValues?.recurrence,
      reminders: initialValues?.reminders || [],
    },
  })

  const handleSubmit = (values: EventFormValues) => {
    const data: EventCreate = {
      type: values.type,
      title: values.title,
      description: values.description,
      date: values.date.toISOString(),
      time: values.time || undefined,
      contact_ids: values.contact_ids,
      is_recurring: !!values.recurrence,
      recurrence: values.recurrence,
      reminders: values.reminders,
    }
    onSubmit(data)
  }

  const selectedType = form.watch('type')

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className={cn('space-y-6', className)}
      >
        {/* Event Type */}
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Тип события</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Выберите тип" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {EVENT_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center gap-2">
                        <span>{EVENT_TYPE_ICONS[type.value]}</span>
                        <span>{type.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Title */}
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Название</FormLabel>
              <FormControl>
                <Input placeholder="Введите название события" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Description */}
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Описание</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Добавьте описание (опционально)"
                  className="resize-none"
                  rows={3}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Date & Time */}
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Дата</FormLabel>
                <FormControl>
                  <DatePicker
                    date={field.value}
                    onSelect={field.onChange}
                    placeholder="Выберите дату"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="time"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Время</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      type="time"
                      className="pl-10"
                      {...field}
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Contact Selector */}
        {contacts.length > 0 && (
          <FormField
            control={form.control}
            name="contact_ids"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Связанные контакты</FormLabel>
                <FormControl>
                  <ContactSelector
                    contacts={contacts}
                    selected={field.value || []}
                    onSelect={field.onChange}
                    multiple
                    placeholder="Выберите контакты"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {/* Recurrence */}
        <FormField
          control={form.control}
          name="recurrence"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <RecurrenceSelector
                  value={field.value}
                  onChange={field.onChange}
                />
              </FormControl>
            </FormItem>
          )}
        />

        {/* Reminders */}
        <FormField
          control={form.control}
          name="reminders"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <ReminderSettings
                  value={field.value || []}
                  onChange={field.onChange}
                />
              </FormControl>
            </FormItem>
          )}
        />

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Отмена
            </Button>
          )}
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Сохранение...' : submitLabel}
          </Button>
        </div>
      </form>
    </Form>
  )
}
