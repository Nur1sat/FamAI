'use client'

import { format, parseISO } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Clock, User } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import type { WorkLog } from '@/types'

interface WorkLogItemProps {
  log: WorkLog
  className?: string
}

export function WorkLogItem({ log, className }: WorkLogItemProps) {
  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} мин`
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}ч ${mins}мин` : `${hours}ч`
  }

  return (
    <Card className={cn('', className)}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback>
              <User className="h-4 w-4" />
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-1">
            <p className="text-sm">{log.content}</p>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatDuration(log.duration_minutes)}
              </span>
              <span>
                {format(parseISO(log.created_at), 'd MMM yyyy, HH:mm', { locale: ru })}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

interface WorkLogListProps {
  logs: WorkLog[]
  className?: string
}

export function WorkLogList({ logs, className }: WorkLogListProps) {
  if (logs.length === 0) {
    return (
      <div className="flex h-20 items-center justify-center text-sm text-muted-foreground">
        Нет записей о работе
      </div>
    )
  }

  return (
    <div className={cn('space-y-3', className)}>
      {logs.map((log, index) => (
        <WorkLogItem key={index} log={log} />
      ))}
    </div>
  )
}
