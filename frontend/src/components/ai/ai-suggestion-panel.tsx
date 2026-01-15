"use client"

import { Bot, Sparkles, ThumbsUp, ThumbsDown, RefreshCw, Loader2 } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { AISuggestion } from "@/types"

interface AISuggestionPanelProps {
  suggestions: AISuggestion[]
  isLoading?: boolean
  onSelect: (suggestion: AISuggestion) => void
  onRefresh?: () => void
  onFeedback?: (suggestionId: string, positive: boolean) => void
  className?: string
}

export function AISuggestionPanel({
  suggestions,
  isLoading = false,
  onSelect,
  onRefresh,
  onFeedback,
  className,
}: AISuggestionPanelProps) {
  if (isLoading) {
    return (
      <Card className={cn("border-primary/20", className)}>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="mr-2 size-5 animate-spin text-primary" />
          <span className="text-sm text-muted-foreground">AI генерирует ответы...</span>
        </CardContent>
      </Card>
    )
  }

  if (suggestions.length === 0) {
    return null
  }

  return (
    <Card className={cn("border-primary/20 bg-primary/5", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
              <Sparkles className="size-4 text-primary" />
            </div>
            <div>
              <CardTitle className="text-sm">AI предложения</CardTitle>
              <CardDescription className="text-xs">
                Выберите ответ или отредактируйте
              </CardDescription>
            </div>
          </div>
          {onRefresh && (
            <Button variant="ghost" size="icon-sm" onClick={onRefresh}>
              <RefreshCw className="size-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {suggestions.map((suggestion) => (
          <SuggestionCard
            key={suggestion.id}
            suggestion={suggestion}
            onSelect={() => onSelect(suggestion)}
            onFeedback={onFeedback}
          />
        ))}
      </CardContent>
    </Card>
  )
}

interface SuggestionCardProps {
  suggestion: AISuggestion
  onSelect: () => void
  onFeedback?: (suggestionId: string, positive: boolean) => void
}

function SuggestionCard({ suggestion, onSelect, onFeedback }: SuggestionCardProps) {
  const confidenceColor =
    suggestion.confidence >= 0.9
      ? "text-green-600"
      : suggestion.confidence >= 0.7
        ? "text-amber-600"
        : "text-muted-foreground"

  return (
    <div
      className="group cursor-pointer rounded-lg border bg-background p-3 transition-colors hover:border-primary/50"
      onClick={onSelect}
    >
      <div className="flex items-start gap-2">
        <Bot className="mt-0.5 size-4 shrink-0 text-primary" />
        <div className="min-w-0 flex-1">
          <p className="text-sm">{suggestion.text}</p>
          <div className="mt-2 flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {suggestion.style}
            </Badge>
            <span className={cn("text-xs", confidenceColor)}>
              {Math.round(suggestion.confidence * 100)}%
            </span>
          </div>
        </div>
      </div>

      {/* Feedback buttons (show on hover) */}
      {onFeedback && (
        <div className="mt-2 flex justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={(e) => {
              e.stopPropagation()
              onFeedback(suggestion.id, true)
            }}
          >
            <ThumbsUp className="size-3" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={(e) => {
              e.stopPropagation()
              onFeedback(suggestion.id, false)
            }}
          >
            <ThumbsDown className="size-3" />
          </Button>
        </div>
      )}
    </div>
  )
}

/**
 * Inline version for message input
 */
export function AISuggestionChips({
  suggestions,
  onSelect,
  className,
}: {
  suggestions: AISuggestion[]
  onSelect: (suggestion: AISuggestion) => void
  className?: string
}) {
  if (suggestions.length === 0) return null

  return (
    <ScrollArea className={cn("max-w-full", className)}>
      <div className="flex gap-2 pb-2">
        <span className="flex items-center gap-1 text-xs text-muted-foreground whitespace-nowrap">
          <Sparkles className="size-3" />
          AI:
        </span>
        {suggestions.map((suggestion) => (
          <Button
            key={suggestion.id}
            variant="outline"
            size="sm"
            className="h-auto whitespace-nowrap py-1 text-xs"
            onClick={() => onSelect(suggestion)}
          >
            {suggestion.text.length > 40
              ? `${suggestion.text.slice(0, 40)}...`
              : suggestion.text}
          </Button>
        ))}
      </div>
    </ScrollArea>
  )
}
