'use client'

import { format, parseISO } from 'date-fns'
import { Bot, User } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import { SuggestedContactCard } from './suggested-contact-card'
import { GiftSuggestionCard } from './gift-suggestion-card'
import type { AIMessage } from '@/types/ai'

interface AIMessageBubbleProps {
  message: AIMessage
  onContactClick?: (contactId: string) => void
  onGiftClick?: (giftId: string) => void
  className?: string
}

export function AIMessageBubble({
  message,
  onContactClick,
  onGiftClick,
  className,
}: AIMessageBubbleProps) {
  const isUser = message.role === 'user'

  // Simple markdown-like formatting
  const formatContent = (content: string) => {
    return content
      .split('\n')
      .map((line, i) => {
        // Bold text
        line = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        // Bullet points
        if (line.startsWith('• ') || line.startsWith('- ')) {
          return `<li key="${i}">${line.slice(2)}</li>`
        }
        return line
      })
      .join('<br/>')
  }

  return (
    <div
      className={cn(
        'flex gap-3',
        isUser ? 'flex-row-reverse' : 'flex-row',
        className
      )}
    >
      <Avatar className="h-8 w-8 shrink-0">
        <AvatarFallback
          className={cn(
            isUser
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted'
          )}
        >
          {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
        </AvatarFallback>
      </Avatar>

      <div
        className={cn(
          'flex max-w-[80%] flex-col gap-2',
          isUser ? 'items-end' : 'items-start'
        )}
      >
        <div
          className={cn(
            'rounded-2xl px-4 py-2',
            isUser
              ? 'bg-primary text-primary-foreground rounded-tr-sm'
              : 'bg-muted rounded-tl-sm'
          )}
        >
          <div
            className="prose prose-sm dark:prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: formatContent(message.content) }}
          />
        </div>

        {/* Suggested Contacts */}
        {message.suggested_contacts && message.suggested_contacts.length > 0 && (
          <div className="w-full space-y-2">
            {message.suggested_contacts.map((contact) => (
              <SuggestedContactCard
                key={contact.contact_id}
                contact={contact}
                onClick={() => onContactClick?.(contact.contact_id)}
              />
            ))}
          </div>
        )}

        {/* Gift Suggestions */}
        {message.suggested_gifts && message.suggested_gifts.length > 0 && (
          <div className="w-full space-y-2">
            {message.suggested_gifts.map((gift) => (
              <GiftSuggestionCard
                key={gift.id}
                gift={gift}
                onClick={() => onGiftClick?.(gift.id)}
              />
            ))}
          </div>
        )}

        <span className="text-xs text-muted-foreground">
          {format(parseISO(message.timestamp), 'HH:mm')}
        </span>
      </div>
    </div>
  )
}
