'use client'

import { Gift, ExternalLink } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { AIGiftSuggestion } from '@/types/ai'

interface GiftSuggestionCardProps {
  gift: AIGiftSuggestion
  onClick?: () => void
  className?: string
}

export function GiftSuggestionCard({
  gift,
  onClick,
  className,
}: GiftSuggestionCardProps) {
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
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-pink-100 text-pink-600">
            <Gift className="h-5 w-5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">{gift.name}</h4>
              <Badge variant="outline" className="text-xs">
                {gift.price_range}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{gift.description}</p>
            <p className="mt-1 text-xs text-muted-foreground italic">
              {gift.reason}
            </p>
          </div>
        </div>

        {gift.link && (
          <div className="mt-3">
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={(e) => {
                e.stopPropagation()
                window.open(gift.link, '_blank')
              }}
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              Открыть
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
