'use client'

import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { TaskPriority } from '@/types'

const PRIORITY_CONFIG: Record<TaskPriority, { label: string; className: string }> = {
  low: {
    label: 'Низкий',
    className: 'bg-green-100 text-green-700 border-green-200',
  },
  medium: {
    label: 'Средний',
    className: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  },
  high: {
    label: 'Высокий',
    className: 'bg-orange-100 text-orange-700 border-orange-200',
  },
  sos: {
    label: 'SOS',
    className: 'bg-red-100 text-red-700 border-red-200 animate-pulse',
  },
}

interface PriorityBadgeProps {
  priority: TaskPriority
  className?: string
}

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  const config = PRIORITY_CONFIG[priority]

  return (
    <Badge variant="outline" className={cn(config.className, className)}>
      {config.label}
    </Badge>
  )
}
