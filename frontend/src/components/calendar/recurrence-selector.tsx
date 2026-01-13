'use client'

import * as React from 'react'
import { Repeat } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import type { Recurrence, RecurrenceFrequency } from '@/types'

const FREQUENCY_OPTIONS: { value: RecurrenceFrequency; label: string }[] = [
  { value: 'daily', label: 'Ежедневно' },
  { value: 'weekly', label: 'Еженедельно' },
  { value: 'monthly', label: 'Ежемесячно' },
  { value: 'yearly', label: 'Ежегодно' },
]

interface RecurrenceSelectorProps {
  value?: Recurrence
  onChange: (value: Recurrence | undefined) => void
  className?: string
}

export function RecurrenceSelector({
  value,
  onChange,
  className,
}: RecurrenceSelectorProps) {
  const [isRecurring, setIsRecurring] = React.useState(!!value)
  const [frequency, setFrequency] = React.useState<RecurrenceFrequency>(
    value?.frequency || 'weekly'
  )
  const [interval, setInterval] = React.useState(value?.interval || 1)

  const handleToggle = (checked: boolean) => {
    setIsRecurring(checked)
    if (checked) {
      onChange({ frequency, interval })
    } else {
      onChange(undefined)
    }
  }

  const handleFrequencyChange = (newFrequency: RecurrenceFrequency) => {
    setFrequency(newFrequency)
    if (isRecurring) {
      onChange({ frequency: newFrequency, interval })
    }
  }

  const handleIntervalChange = (newInterval: number) => {
    const validInterval = Math.max(1, newInterval)
    setInterval(validInterval)
    if (isRecurring) {
      onChange({ frequency, interval: validInterval })
    }
  }

  const getIntervalLabel = () => {
    switch (frequency) {
      case 'daily':
        return interval === 1 ? 'день' : 'дней'
      case 'weekly':
        return interval === 1 ? 'неделю' : 'недель'
      case 'monthly':
        return interval === 1 ? 'месяц' : 'месяцев'
      case 'yearly':
        return interval === 1 ? 'год' : 'лет'
    }
  }

  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Repeat className="h-4 w-4 text-muted-foreground" />
          <Label htmlFor="recurrence-toggle">Повторять</Label>
        </div>
        <Switch
          id="recurrence-toggle"
          checked={isRecurring}
          onCheckedChange={handleToggle}
        />
      </div>

      {isRecurring && (
        <div className="space-y-3 rounded-lg border p-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Частота</Label>
              <Select value={frequency} onValueChange={handleFrequencyChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FREQUENCY_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Каждые</Label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min={1}
                  max={99}
                  value={interval}
                  onChange={(e) => handleIntervalChange(Number(e.target.value))}
                  className="w-16"
                />
                <span className="text-sm text-muted-foreground">
                  {getIntervalLabel()}
                </span>
              </div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Повторять каждые {interval} {getIntervalLabel()}
          </p>
        </div>
      )}
    </div>
  )
}
