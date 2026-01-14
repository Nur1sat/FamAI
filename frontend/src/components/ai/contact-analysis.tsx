'use client'

import {
  Brain,
  Heart,
  MessageSquare,
  Lightbulb,
  TrendingUp,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import type { ContactAnalysis as ContactAnalysisType } from '@/types/ai'

const STRENGTH_CONFIG = {
  strong: { label: 'Крепкие', color: 'text-green-600', progress: 90 },
  medium: { label: 'Средние', color: 'text-yellow-600', progress: 60 },
  weak: { label: 'Слабые', color: 'text-red-600', progress: 30 },
}

interface ContactAnalysisProps {
  analysis: ContactAnalysisType
  onApplySuggestion?: (suggestion: string) => void
  isLoading?: boolean
  className?: string
}

export function ContactAnalysis({
  analysis,
  onApplySuggestion,
  isLoading = false,
  className,
}: ContactAnalysisProps) {
  const strengthConfig = STRENGTH_CONFIG[analysis.relationship_strength]

  if (isLoading) {
    return (
      <Card className={cn('', className)}>
        <CardContent className="flex h-40 items-center justify-center">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Brain className="h-5 w-5 animate-pulse" />
            Анализируем контакт...
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={cn('', className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Brain className="h-5 w-5 text-purple-500" />
          AI Анализ контакта
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Relationship Strength */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm">
              <Heart className="h-4 w-4" />
              Сила отношений
            </span>
            <Badge variant="outline" className={strengthConfig.color}>
              {strengthConfig.label}
            </Badge>
          </div>
          <Progress value={strengthConfig.progress} className="h-2" />
        </div>

        {/* Communication Style */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium">
            <MessageSquare className="h-4 w-4" />
            Стиль общения
          </div>
          <p className="text-sm text-muted-foreground">
            {analysis.communication_style}
          </p>
        </div>

        {/* Interests */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium">
            <TrendingUp className="h-4 w-4" />
            Интересы
          </div>
          <div className="flex flex-wrap gap-1">
            {analysis.interests.map((interest) => (
              <Badge key={interest} variant="secondary">
                {interest}
              </Badge>
            ))}
          </div>
        </div>

        {/* Suggestions */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Lightbulb className="h-4 w-4 text-yellow-500" />
            Рекомендации
          </div>
          <div className="space-y-2">
            {analysis.suggestions.map((suggestion, i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-lg border p-2"
              >
                <span className="text-sm">{suggestion}</span>
                {onApplySuggestion && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onApplySuggestion(suggestion)}
                  >
                    Применить
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
