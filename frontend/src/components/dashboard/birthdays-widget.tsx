'use client'

import { format, parseISO } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Gift, MessageCircle, ChevronRight, Cake } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import type { UpcomingBirthday } from '@/types'

interface BirthdayItemProps {
  birthday: UpcomingBirthday
  onSendGreeting?: (contactId: string) => void
  onSuggestGift?: (contactId: string) => void
  onClick?: (birthday: UpcomingBirthday) => void
}

function BirthdayItem({
  birthday,
  onSendGreeting,
  onSuggestGift,
  onClick,
}: BirthdayItemProps) {
  const isToday = birthday.days_until === 0
  const isTomorrow = birthday.days_until === 1

  const getDaysText = () => {
    if (isToday) return 'Сегодня!'
    if (isTomorrow) return 'Завтра'
    return `Через ${birthday.days_until} дн.`
  }

  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-lg p-3 transition-colors',
        isToday && 'bg-primary/5 border border-primary/20',
        !isToday && 'hover:bg-muted/50'
      )}
    >
      <button
        onClick={() => onClick?.(birthday)}
        className="flex min-w-0 flex-1 items-center gap-3 text-left"
      >
        <div className="relative">
          <Avatar className="h-10 w-10">
            <AvatarImage src={birthday.avatar_url} />
            <AvatarFallback>{birthday.name.charAt(0)}</AvatarFallback>
          </Avatar>
          {isToday && (
            <span className="absolute -right-1 -top-1 text-sm">🎂</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium truncate">{birthday.name}</p>
          <p className="text-xs text-muted-foreground">
            {birthday.age_will_be && `${birthday.age_will_be} лет • `}
            {format(parseISO(birthday.birthday), 'd MMMM', { locale: ru })}
          </p>
        </div>
      </button>

      <Badge
        variant={isToday ? 'default' : isTomorrow ? 'secondary' : 'outline'}
        className="shrink-0"
      >
        {getDaysText()}
      </Badge>

      <TooltipProvider>
        <div className="flex gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={(e) => {
                  e.stopPropagation()
                  onSendGreeting?.(birthday.contact_id)
                }}
              >
                <MessageCircle className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Поздравить</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={(e) => {
                  e.stopPropagation()
                  onSuggestGift?.(birthday.contact_id)
                }}
              >
                <Gift className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Подобрать подарок</TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    </div>
  )
}

interface BirthdaysWidgetProps {
  birthdays: UpcomingBirthday[]
  onBirthdayClick?: (birthday: UpcomingBirthday) => void
  onSendGreeting?: (contactId: string) => void
  onSuggestGift?: (contactId: string) => void
  onViewAll?: () => void
  className?: string
}

export function BirthdaysWidget({
  birthdays,
  onBirthdayClick,
  onSendGreeting,
  onSuggestGift,
  onViewAll,
  className,
}: BirthdaysWidgetProps) {
  if (birthdays.length === 0) {
    return (
      <Card className={className}>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">🎂 Дни рождения</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-24 items-center justify-center text-muted-foreground">
            <p className="text-sm">Нет ближайших дней рождения</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg">🎂 Дни рождения</CardTitle>
        {onViewAll && (
          <button
            onClick={onViewAll}
            className="text-xs text-primary hover:underline"
          >
            Все дни рождения
          </button>
        )}
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[280px]">
          <div className="space-y-1 px-4 pb-4">
            {birthdays.map((birthday) => (
              <BirthdayItem
                key={birthday.contact_id}
                birthday={birthday}
                onClick={onBirthdayClick}
                onSendGreeting={onSendGreeting}
                onSuggestGift={onSuggestGift}
              />
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
