'use client'

import { formatDistanceToNow } from 'date-fns'
import { ru } from 'date-fns/locale'
import { MessageCircle, CheckSquare, UserPlus, Calendar } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import type { ActivityItem } from '@/types'

const ACTIVITY_ICONS = {
  message: MessageCircle,
  task: CheckSquare,
  contact: UserPlus,
  event: Calendar,
}

const ACTIVITY_COLORS = {
  message: 'text-blue-500 bg-blue-500/10',
  task: 'text-green-500 bg-green-500/10',
  contact: 'text-purple-500 bg-purple-500/10',
  event: 'text-orange-500 bg-orange-500/10',
}

interface ActivityItemProps {
  activity: ActivityItem
  onClick?: (activity: ActivityItem) => void
}

function ActivityItemRow({ activity, onClick }: ActivityItemProps) {
  const Icon = ACTIVITY_ICONS[activity.type]
  const colorClass = ACTIVITY_COLORS[activity.type]

  return (
    <button
      onClick={() => onClick?.(activity)}
      className={cn(
        'flex w-full items-start gap-3 rounded-lg p-3 text-left transition-colors',
        'hover:bg-muted/50',
        onClick && 'cursor-pointer'
      )}
    >
      <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full', colorClass)}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium leading-tight">{activity.title}</p>
        <p className="text-xs text-muted-foreground line-clamp-1">
          {activity.description}
        </p>
      </div>
      <span className="shrink-0 text-xs text-muted-foreground">
        {formatDistanceToNow(new Date(activity.timestamp), {
          addSuffix: true,
          locale: ru,
        })}
      </span>
    </button>
  )
}

interface ActivityFeedProps {
  activities: ActivityItem[]
  onActivityClick?: (activity: ActivityItem) => void
  maxHeight?: number
  className?: string
}

export function ActivityFeed({
  activities,
  onActivityClick,
  maxHeight = 400,
  className,
}: ActivityFeedProps) {
  if (activities.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg">Активность</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-32 items-center justify-center text-muted-foreground">
            <p className="text-sm">Нет активности</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">🔔 Последняя активность</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea style={{ height: maxHeight }}>
          <div className="space-y-1 px-4 pb-4">
            {activities.map((activity) => (
              <ActivityItemRow
                key={activity.id}
                activity={activity}
                onClick={onActivityClick}
              />
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
