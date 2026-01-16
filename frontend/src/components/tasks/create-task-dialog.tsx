'use client'

import * as React from 'react'
import { Plus } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { TaskForm } from './task-form'
import type { TaskCreate, EditableTaskStatus } from '@/types'

interface CreateTaskDialogProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  initialStatus?: EditableTaskStatus
  onSubmit: (data: TaskCreate) => void
  isLoading?: boolean
  trigger?: React.ReactNode
}

export function CreateTaskDialog({
  open,
  onOpenChange,
  initialStatus = 'todo',
  onSubmit,
  isLoading = false,
  trigger,
}: CreateTaskDialogProps) {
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

  const handleSubmit = (data: TaskCreate) => {
    onSubmit(data)
    handleOpenChange(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Новая задача
          </DialogTitle>
          <DialogDescription>
            Создайте новую задачу для Kanban доски
          </DialogDescription>
        </DialogHeader>
        <TaskForm
          initialValues={{ status: initialStatus }}
          onSubmit={handleSubmit}
          onCancel={() => handleOpenChange(false)}
          isLoading={isLoading}
          submitLabel="Создать"
        />
      </DialogContent>
    </Dialog>
  )
}
