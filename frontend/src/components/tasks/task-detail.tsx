'use client'

import * as React from 'react'
import { format, parseISO, isPast } from 'date-fns'
import { ru } from 'date-fns/locale'
import {
  ArrowLeft,
  Calendar,
  Clock,
  MoreHorizontal,
  Pencil,
  Trash2,
  Tag,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import { TaskStatusBadge } from './task-status-badge'
import { PriorityBadge } from './priority-badge'
import { WorkLogList } from './work-log'
import { AddWorkLogDialog } from './add-work-log-dialog'
import { cn } from '@/lib/utils'
import type { Task, TaskStatus, EditableTaskStatus, WorkLogInput } from '@/types'

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 'todo', label: 'К выполнению' },
  { value: 'in_progress', label: 'В работе' },
  { value: 'done', label: 'Готово' },
]

interface TaskDetailProps {
  task: Task
  onBack?: () => void
  onEdit?: (task: Task) => void
  onDelete?: (task: Task) => void
  onStatusChange?: (status: EditableTaskStatus) => void
  onAddWorkLog?: (log: WorkLogInput) => void
  className?: string
}

export function TaskDetail({
  task,
  onBack,
  onEdit,
  onDelete,
  onStatusChange,
  onAddWorkLog,
  className,
}: TaskDetailProps) {
  const isOverdue =
    task.deadline && isPast(parseISO(task.deadline)) && task.status !== 'done'

  const totalWorkTime = task.work_logs?.reduce(
    (acc, log) => acc + log.duration_minutes,
    0
  ) || 0

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} мин`
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}ч ${mins}мин` : `${hours}ч`
  }

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {onBack && (
            <Button variant="ghost" size="icon" onClick={onBack}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
          )}
          <div>
            <h1 className="text-2xl font-bold">{task.title}</h1>
            <p className="text-sm text-muted-foreground">
              Создано: {format(parseISO(task.created_at), 'd MMMM yyyy', { locale: ru })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {(onEdit || onDelete) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                  <MoreHorizontal className="h-4 w-4" />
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
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Main Content */}
        <div className="space-y-6 md:col-span-2">
          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Описание</CardTitle>
            </CardHeader>
            <CardContent>
              {task.description ? (
                <p className="whitespace-pre-wrap">{task.description}</p>
              ) : (
                <p className="text-muted-foreground">Нет описания</p>
              )}
            </CardContent>
          </Card>

          {/* Work Logs */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Записи о работе</CardTitle>
              {onAddWorkLog && (
                <AddWorkLogDialog
                  onSubmit={onAddWorkLog}
                />
              )}
            </CardHeader>
            <CardContent>
              <WorkLogList logs={task.work_logs || []} />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Status Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Статус</CardTitle>
            </CardHeader>
            <CardContent>
              {onStatusChange ? (
                <Select
                  value={task.status}
                  onValueChange={(v) => onStatusChange(v as EditableTaskStatus)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <TaskStatusBadge status={task.status} />
              )}
            </CardContent>
          </Card>

          {/* Details Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Детали</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Приоритет</span>
                <PriorityBadge priority={task.priority} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Дедлайн</span>
                {task.deadline ? (
                  <Badge variant={isOverdue ? 'destructive' : 'secondary'}>
                    <Calendar className="mr-1 h-3 w-3" />
                    {format(parseISO(task.deadline), 'd MMM yyyy', { locale: ru })}
                  </Badge>
                ) : (
                  <span className="text-sm">Не указан</span>
                )}
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Затрачено</span>
                <span className="flex items-center gap-1 text-sm">
                  <Clock className="h-3 w-3" />
                  {formatDuration(totalWorkTime)}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Tags Card */}
          {task.tags && task.tags.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Tag className="h-4 w-4" />
                  Теги
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1">
                  {task.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
