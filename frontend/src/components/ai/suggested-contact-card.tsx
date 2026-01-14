'use client'

import { Phone, MessageSquare, User } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { SuggestedContact } from '@/types/ai'

interface SuggestedContactCardProps {
  contact: SuggestedContact
  onClick?: () => void
  onMessage?: () => void
  onCall?: () => void
  className?: string
}

export function SuggestedContactCard({
  contact,
  onClick,
  onMessage,
  onCall,
  className,
}: SuggestedContactCardProps) {
  const relevancePercent = Math.round(contact.relevance_score * 100)

  return (
    <Card
      className={cn(
        'cursor-pointer transition-all hover:shadow-md',
        className
      )}
      onClick={onClick}
    >
      <CardContent className="p-3">
        <div className="flex items-start gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={contact.avatar_url} />
            <AvatarFallback>
              <User className="h-5 w-5" />
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">{contact.name}</h4>
              <Badge variant="secondary" className="text-xs">
                {relevancePercent}%
              </Badge>
            </div>
            {contact.phone && (
              <p className="text-sm text-muted-foreground">{contact.phone}</p>
            )}
            <p className="mt-1 text-xs text-muted-foreground">{contact.reason}</p>
          </div>
        </div>

        {(onMessage || onCall) && (
          <div className="mt-3 flex gap-2">
            {onMessage && (
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={(e) => {
                  e.stopPropagation()
                  onMessage()
                }}
              >
                <MessageSquare className="mr-2 h-4 w-4" />
                Написать
              </Button>
            )}
            {onCall && (
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={(e) => {
                  e.stopPropagation()
                  onCall()
                }}
              >
                <Phone className="mr-2 h-4 w-4" />
                Позвонить
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
