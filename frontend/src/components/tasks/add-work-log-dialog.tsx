'use client'

import * as React from 'react'
import { Clock, Plus } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { WorkLog } from '@/types'

interface AddWorkLogDialogProps {
  onSubmit: (log: Omit<WorkLog, 'created_at'>) => void
  trigger?: React.ReactNode
}

export function AddWorkLogDialog({ onSubmit, trigger }: AddWorkLogDialogProps) {
  const [open, setOpen] = React.useState(false)
  const [content, setContent] = React.useState('')
  const [hours, setHours] = React.useState(0)
  const [minutes, setMinutes] = React.useState(30)

  const handleSubmit = () => {
    const duration = hours * 60 + minutes
    if (content.trim() && duration > 0) {
      onSubmit({
        content: content.trim(),
        duration_minutes: duration,
      })
      setContent('')
      setHours(0)
      setMinutes(30)
      setOpen(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Добавить запись
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Запись о работе
          </DialogTitle>
          <DialogDescription>
            Добавьте информацию о проделанной работе
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="content">Что сделано</Label>
            <Textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Опишите выполненную работу..."
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label>Затраченное время</Label>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                min={0}
                max={24}
                value={hours}
                onChange={(e) => setHours(Number(e.target.value))}
                className="w-20"
              />
              <span className="text-sm text-muted-foreground">ч</span>
              <Input
                type="number"
                min={0}
                max={59}
                step={5}
                value={minutes}
                onChange={(e) => setMinutes(Number(e.target.value))}
                className="w-20"
              />
              <span className="text-sm text-muted-foreground">мин</span>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Отмена
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!content.trim() || (hours === 0 && minutes === 0)}
            >
              Добавить
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
