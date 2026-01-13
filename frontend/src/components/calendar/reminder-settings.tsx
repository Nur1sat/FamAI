'use client'

import * as React from 'react'
import { Bell, Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import type { Reminder } from '@/types'

type ReminderInput = Omit<Reminder, 'sent'>

const REMINDER_OPTIONS = [
  { value: 'at_time', label: 'В момент события' },
  { value: '5_min', label: 'За 5 минут' },
  { value: '15_min', label: 'За 15 минут' },
  { value: '30_min', label: 'За 30 минут' },
  { value: '1_hour', label: 'За 1 час' },
  { value: '2_hours', label: 'За 2 часа' },
  { value: '1_day', label: 'За 1 день' },
  { value: '2_days', label: 'За 2 дня' },
  { value: '1_week', label: 'За 1 неделю' },
]

function parseReminderValue(value: string): ReminderInput {
  switch (value) {
    case 'at_time':
      return { hours_before: 0 }
    case '5_min':
      return { hours_before: 0.083 } // ~5 min
    case '15_min':
      return { hours_before: 0.25 }
    case '30_min':
      return { hours_before: 0.5 }
    case '1_hour':
      return { hours_before: 1 }
    case '2_hours':
      return { hours_before: 2 }
    case '1_day':
      return { days_before: 1 }
    case '2_days':
      return { days_before: 2 }
    case '1_week':
      return { days_before: 7 }
    default:
      return { days_before: 1 }
  }
}

function getReminderValue(reminder: ReminderInput): string {
  if (reminder.days_before === 7) return '1_week'
  if (reminder.days_before === 2) return '2_days'
  if (reminder.days_before === 1) return '1_day'
  if (reminder.hours_before === 2) return '2_hours'
  if (reminder.hours_before === 1) return '1_hour'
  if (reminder.hours_before === 0.5) return '30_min'
  if (reminder.hours_before === 0.25) return '15_min'
  if (reminder.hours_before && reminder.hours_before < 0.1) return '5_min'
  if (reminder.hours_before === 0) return 'at_time'
  return '1_day'
}

interface ReminderSettingsProps {
  value: ReminderInput[]
  onChange: (reminders: ReminderInput[]) => void
  maxReminders?: number
  className?: string
}

export function ReminderSettings({
  value,
  onChange,
  maxReminders = 5,
  className,
}: ReminderSettingsProps) {
  const addReminder = () => {
    if (value.length < maxReminders) {
      onChange([...value, { days_before: 1 }])
    }
  }

  const removeReminder = (index: number) => {
    onChange(value.filter((_, i) => i !== index))
  }

  const updateReminder = (index: number, newValue: string) => {
    const newReminders = [...value]
    newReminders[index] = parseReminderValue(newValue)
    onChange(newReminders)
  }

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-muted-foreground" />
          <Label>Напоминания</Label>
        </div>
        {value.length < maxReminders && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addReminder}
          >
            <Plus className="mr-1 h-3 w-3" />
            Добавить
          </Button>
        )}
      </div>

      {value.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Нет напоминаний. Добавьте, чтобы получить уведомление.
        </p>
      ) : (
        <div className="space-y-2">
          {value.map((reminder, index) => (
            <div key={index} className="flex items-center gap-2">
              <Select
                value={getReminderValue(reminder)}
                onValueChange={(v) => updateReminder(index, v)}
              >
                <SelectTrigger className="flex-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {REMINDER_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0"
                onClick={() => removeReminder(index)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
