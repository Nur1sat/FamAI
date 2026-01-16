'use client'

import * as React from 'react'
import { Gift, Sparkles, DollarSign } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { GiftSuggestionCard } from './gift-suggestion-card'
import { cn } from '@/lib/utils'
import type { AIGiftSuggestion } from '@/types/ai'

const OCCASIONS = [
  { value: 'birthday', label: 'День рождения' },
  { value: 'anniversary', label: 'Годовщина' },
  { value: 'holiday', label: 'Праздник' },
  { value: 'just_because', label: 'Просто так' },
]

const BUDGET_RANGES = [
  { value: '0-2000', label: 'До 2 000 ₽' },
  { value: '2000-5000', label: '2 000 - 5 000 ₽' },
  { value: '5000-10000', label: '5 000 - 10 000 ₽' },
  { value: '10000+', label: 'Более 10 000 ₽' },
]

interface GiftSuggestionsProps {
  contactName?: string
  suggestions: AIGiftSuggestion[]
  isLoading?: boolean
  onGenerate: (params: { occasion: string; budget: string }) => void
  onGiftClick?: (giftId: string) => void
  className?: string
}

export function GiftSuggestions({
  contactName,
  suggestions,
  isLoading = false,
  onGenerate,
  onGiftClick,
  className,
}: GiftSuggestionsProps) {
  const [occasion, setOccasion] = React.useState('birthday')
  const [budget, setBudget] = React.useState('2000-5000')

  const handleGenerate = () => {
    onGenerate({ occasion, budget })
  }

  return (
    <Card className={cn('', className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gift className="h-5 w-5 text-pink-500" />
          Подбор подарка
          {contactName && (
            <span className="font-normal text-muted-foreground">
              для {contactName}
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Filters */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Повод</Label>
            <Select value={occasion} onValueChange={setOccasion}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {OCCASIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Бюджет</Label>
            <Select value={budget} onValueChange={setBudget}>
              <SelectTrigger>
                <DollarSign className="mr-2 h-4 w-4" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {BUDGET_RANGES.map((b) => (
                  <SelectItem key={b.value} value={b.value}>
                    {b.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button onClick={handleGenerate} disabled={isLoading} className="w-full">
          <Sparkles className="mr-2 h-4 w-4" />
          {isLoading ? 'Подбираем...' : 'Подобрать подарки'}
        </Button>

        {/* Results */}
        {suggestions.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-medium">Рекомендации:</h4>
            {suggestions.map((gift) => (
              <GiftSuggestionCard
                key={gift.id}
                gift={gift}
                onClick={() => onGiftClick?.(gift.id)}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
