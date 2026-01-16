'use client'

import { useDroppable } from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { Plus } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { TaskCard } from './task-card'
import { cn } from '@/lib/utils'
import type { Task, EditableTaskStatus } from '@/types'

const STATUS_CONFIG: Record<EditableTaskStatus, { label: string; color: string; bgColor: string }> = {
  todo: {
    label: 'К выполнению',
    color: 'text-slate-600',
    bgColor: 'bg-slate-100 dark:bg-slate-800',
  },
  in_progress: {
    label: 'В работе',
    color: 'text-blue-600',
    bgColor: 'bg-blue-100 dark:bg-blue-900/30',
  },
  done: {
    label: 'Готово',
    color: 'text-green-600',
    bgColor: 'bg-green-100 dark:bg-green-900/30',
  },
}

interface KanbanColumnProps {
  status: EditableTaskStatus
  tasks: Task[]
  onTaskClick?: (task: Task) => void
  onTaskEdit?: (task: Task) => void
  onTaskDelete?: (task: Task) => void
  onAddTask?: (status: EditableTaskStatus) => void
  className?: string
}

export function KanbanColumn({
  status,
  tasks,
  onTaskClick,
  onTaskEdit,
  onTaskDelete,
  onAddTask,
  className,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
  })

  const config = STATUS_CONFIG[status]
  const taskIds = tasks.map((t) => t.id)

  return (
    <Card
      ref={setNodeRef}
      className={cn(
        'flex h-full flex-col transition-colors',
        isOver && 'ring-2 ring-primary ring-offset-2',
        className
      )}
    >
      <CardHeader className={cn('pb-3', config.bgColor)}>
        <div className="flex items-center justify-between">
          <CardTitle className={cn('flex items-center gap-2 text-base', config.color)}>
            {config.label}
            <Badge variant="secondary" className="ml-1">
              {tasks.length}
            </Badge>
          </CardTitle>
          {onAddTask && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => onAddTask(status)}
            >
              <Plus className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-2">
        <ScrollArea className="h-[calc(100vh-280px)]">
          <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
            <div className="space-y-2 p-1">
              {tasks.length === 0 ? (
                <div className="flex h-20 items-center justify-center rounded-lg border-2 border-dashed text-sm text-muted-foreground">
                  Перетащите задачу сюда
                </div>
              ) : (
                tasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onClick={onTaskClick}
                    onEdit={onTaskEdit}
                    onDelete={onTaskDelete}
                  />
                ))
              )}
            </div>
          </SortableContext>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
