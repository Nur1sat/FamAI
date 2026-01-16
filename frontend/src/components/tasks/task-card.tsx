'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { format, parseISO, isPast, isToday } from 'date-fns'
import { ru } from 'date-fns/locale'
import {
  GripVertical,
  Calendar,
  MoreHorizontal,
  Pencil,
  Trash2,
  Clock,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { PRIORITY_COLORS } from '@/lib/constants'
import type { Task, TaskPriority } from '@/types'

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
  sos: 'SOS',
}

interface TaskCardProps {
  task: Task
  onClick?: (task: Task) => void
  onEdit?: (task: Task) => void
  onDelete?: (task: Task) => void
  isDragging?: boolean
  className?: string
}

export function TaskCard({
  task,
  onClick,
  onEdit,
  onDelete,
  isDragging = false,
  className,
}: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const isOverdue = task.deadline && isPast(parseISO(task.deadline)) && task.status !== 'done'
  const isDueToday = task.deadline && isToday(parseISO(task.deadline))

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={cn(
        'cursor-pointer transition-all hover:shadow-md',
        (isDragging || isSortableDragging) && 'opacity-50 shadow-lg rotate-2',
        isOverdue && 'border-destructive/50',
        className
      )}
    >
      <CardContent className="p-3">
        <div className="flex items-start gap-2">
          {/* Drag Handle */}
          <button
            {...attributes}
            {...listeners}
            className="mt-0.5 cursor-grab touch-none text-muted-foreground hover:text-foreground active:cursor-grabbing"
          >
            <GripVertical className="h-4 w-4" />
          </button>

          {/* Content */}
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <button
                onClick={() => onClick?.(task)}
                className="text-left"
              >
                <h4 className="font-medium leading-tight line-clamp-2">
                  {task.title}
                </h4>
              </button>

              {(onEdit || onDelete) && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 shrink-0"
                    >
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {onEdit && (
                      <DropdownMenuItem onClick={() => onEdit(task)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Редактировать
                      </DropdownMenuItem>
                    )}
                    {onDelete && (
                      <DropdownMenuItem
                        onClick={() => onDelete(task)}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Удалить
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>

            {task.description && (
              <p className="text-xs text-muted-foreground line-clamp-2">
                {task.description}
              </p>
            )}

            {/* Meta */}
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge
                variant="outline"
                className={cn('text-xs', PRIORITY_COLORS[task.priority])}
              >
                {PRIORITY_LABELS[task.priority]}
              </Badge>

              {task.deadline && (
                <Badge
                  variant={isOverdue ? 'destructive' : isDueToday ? 'default' : 'secondary'}
                  className="text-xs"
                >
                  <Calendar className="mr-1 h-3 w-3" />
                  {format(parseISO(task.deadline), 'd MMM', { locale: ru })}
                </Badge>
              )}

              {task.tags?.slice(0, 2).map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
              {task.tags && task.tags.length > 2 && (
                <Badge variant="secondary" className="text-xs">
                  +{task.tags.length - 2}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Simplified card for drag overlay
export function TaskCardOverlay({ task }: { task: Task }) {
  return (
    <Card className="cursor-grabbing shadow-xl rotate-3">
      <CardContent className="p-3">
        <h4 className="font-medium leading-tight line-clamp-2">{task.title}</h4>
        <div className="mt-2 flex items-center gap-1.5">
          <Badge
            variant="outline"
            className={cn('text-xs', PRIORITY_COLORS[task.priority])}
          >
            {PRIORITY_LABELS[task.priority]}
          </Badge>
        </div>
      </CardContent>
    </Card>
  )
}
