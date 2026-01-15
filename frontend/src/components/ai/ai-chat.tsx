'use client'

import * as React from 'react'
import { Send, Trash2, Sparkles } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { AIMessageBubble } from './ai-message-bubble'
import { cn } from '@/lib/utils'
import type { AIMessage } from '@/types/ai'

const QUICK_ACTIONS = [
  { label: '📊 Сводка дня', message: 'Что у меня сегодня?' },
  { label: '👥 Найди контакты', message: 'Найди контакты для связи' },
  { label: '🎁 Подбери подарок', message: 'Подбери подарок' },
]

interface AIChatProps {
  messages: AIMessage[]
  onSendMessage: (content: string) => void
  onClearHistory?: () => void
  isLoading?: boolean
  onContactClick?: (contactId: string) => void
  onGiftClick?: (giftId: string) => void
  className?: string
}

export function AIChat({
  messages,
  onSendMessage,
  onClearHistory,
  isLoading = false,
  onContactClick,
  onGiftClick,
  className,
}: AIChatProps) {
  const [input, setInput] = React.useState('')
  const scrollRef = React.useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom
  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim())
      setInput('')
    }
  }

  const handleQuickAction = (message: string) => {
    if (!isLoading) {
      onSendMessage(message)
    }
  }

  return (
    <Card className={cn('flex h-full flex-col', className)}>
      <CardHeader className="flex flex-row items-center justify-between border-b px-4 py-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Sparkles className="h-5 w-5 text-primary" />
          AI Ассистент
        </CardTitle>
        {onClearHistory && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearHistory}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Очистить
          </Button>
        )}
      </CardHeader>

      <CardContent className="flex flex-1 flex-col p-0">
        {/* Messages */}
        <ScrollArea ref={scrollRef} className="flex-1 p-4">
          <div className="space-y-4">
            {messages.map((message) => (
              <AIMessageBubble
                key={message.id}
                message={message}
                onContactClick={onContactClick}
                onGiftClick={onGiftClick}
              />
            ))}
            {isLoading && (
              <div className="flex gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                  <Sparkles className="h-4 w-4 animate-pulse" />
                </div>
                <div className="rounded-2xl rounded-tl-sm bg-muted px-4 py-2">
                  <div className="flex gap-1">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/50" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/50 [animation-delay:0.1s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/50 [animation-delay:0.2s]" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Quick Actions */}
        <div className="border-t px-4 py-2">
          <div className="flex flex-wrap gap-2">
            {QUICK_ACTIONS.map((action) => (
              <Button
                key={action.label}
                variant="outline"
                size="sm"
                onClick={() => handleQuickAction(action.message)}
                disabled={isLoading}
              >
                {action.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} className="border-t p-4">
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Напишите сообщение..."
              disabled={isLoading}
              className="flex-1"
            />
            <Button type="submit" disabled={!input.trim() || isLoading}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
