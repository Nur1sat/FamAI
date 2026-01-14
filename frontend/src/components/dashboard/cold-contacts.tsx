'use client'

import { Thermometer, MessageCircle, ChevronRight, Sparkles } from 'lucide-react'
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
import { WARMTH_COLORS, WARMTH_TEXT_COLORS } from '@/lib/constants'
import type { ColdContact, WarmthStatus } from '@/types'

interface ColdContactItemProps {
  contact: ColdContact
  onMessageClick?: (contactId: string, suggestion?: string) => void
  onClick?: (contact: ColdContact) => void
}

function ColdContactItem({
  contact,
  onMessageClick,
  onClick,
}: ColdContactItemProps) {
  const warmthColor = WARMTH_COLORS[contact.warmth.status]
  const warmthTextColor = WARMTH_TEXT_COLORS[contact.warmth.status]

  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-lg p-3 transition-colors',
        'hover:bg-muted/50'
      )}
    >
      <button
        onClick={() => onClick?.(contact)}
        className="flex min-w-0 flex-1 items-center gap-3 text-left"
      >
        <div className="relative">
          <Avatar className="h-10 w-10">
            <AvatarImage src={contact.avatar_url} />
            <AvatarFallback>{contact.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <span
            className={cn(
              'absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-background',
              warmthColor
            )}
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium truncate">{contact.name}</p>
          <p className={cn('text-xs', warmthTextColor)}>
            {contact.warmth.days_inactive} дней без общения
          </p>
        </div>
      </button>

      <TooltipProvider>
        <div className="flex items-center gap-2">
          {contact.suggestion && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1 text-xs"
                  onClick={(e) => {
                    e.stopPropagation()
                    onMessageClick?.(contact.id, contact.suggestion)
                  }}
                >
                  <Sparkles className="h-3 w-3" />
                  AI подсказка
                </Button>
              </TooltipTrigger>
              <TooltipContent side="left" className="max-w-xs">
                <p className="text-sm">{contact.suggestion}</p>
              </TooltipContent>
            </Tooltip>
          )}

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={(e) => {
                  e.stopPropagation()
                  onMessageClick?.(contact.id)
                }}
              >
                <MessageCircle className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Написать</TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    </div>
  )
}

interface ColdContactsWidgetProps {
  contacts: ColdContact[]
  onContactClick?: (contact: ColdContact) => void
  onMessageClick?: (contactId: string, suggestion?: string) => void
  onViewAll?: () => void
  className?: string
}

export function ColdContactsWidget({
  contacts,
  onContactClick,
  onMessageClick,
  onViewAll,
  className,
}: ColdContactsWidgetProps) {
  if (contacts.length === 0) {
    return (
      <Card className={className}>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Thermometer className="h-5 w-5 text-red-500" />
            Остывающие контакты
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-24 flex-col items-center justify-center text-muted-foreground">
            <span className="text-2xl">🎉</span>
            <p className="text-sm">Все контакты в порядке!</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Thermometer className="h-5 w-5 text-red-500" />
          Остывающие контакты
        </CardTitle>
        {onViewAll && (
          <button
            onClick={onViewAll}
            className="text-xs text-primary hover:underline"
          >
            Все контакты
          </button>
        )}
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[280px]">
          <div className="space-y-1 px-4 pb-4">
            {contacts.map((contact) => (
              <ColdContactItem
                key={contact.id}
                contact={contact}
                onClick={onContactClick}
                onMessageClick={onMessageClick}
              />
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
