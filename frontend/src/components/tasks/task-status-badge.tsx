'use client'

import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { TaskStatus } from '@/types'

const STATUS_CONFIG: Record<TaskStatus, { label: string; className: string }> = {
  todo: {
    label: 'К выполнению',
    className: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  in_progress: {
    label: 'В работе',
    className: 'bg-blue-100 text-blue-700 border-blue-200',
  },
  done: {
    label: 'Готово',
    className: 'bg-green-100 text-green-700 border-green-200',
  },
  overdue: {
    label: 'Просрочено',
    className: 'bg-red-100 text-red-700 border-red-200',
  },
}

interface TaskStatusBadgeProps {
  status: TaskStatus
  className?: string
}

export function TaskStatusBadge({ status, className }: TaskStatusBadgeProps) {
  const config = STATUS_CONFIG[status]

  return (
    <Badge variant="outline" className={cn(config.className, className)}>
      {config.label}
    </Badge>
  )
}
