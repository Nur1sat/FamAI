"use client"

import { useState } from "react"
import { Bot, Send, RefreshCw, Loader2, Check, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface AIPrompterProps {
  originalText: string
  contactName: string
  style?: string
  onSend: (text: string) => void
  onCancel: () => void
  onRegenerate?: () => void
  isLoading?: boolean
  className?: string
}

export function AIPrompter({
  originalText,
  contactName,
  style = "friendly",
  onSend,
  onCancel,
  onRegenerate,
  isLoading = false,
  className,
}: AIPrompterProps) {
  const [text, setText] = useState(originalText)
  const [isEdited, setIsEdited] = useState(false)

  const handleTextChange = (value: string) => {
    setText(value)
    setIsEdited(value !== originalText)
  }

  const handleSend = () => {
    if (text.trim()) {
      onSend(text.trim())
    }
  }

  return (
    <Card className={cn("border-primary/20 bg-gradient-to-br from-primary/5 to-violet-500/5", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-violet-600">
              <Bot className="size-4 text-white" />
            </div>
            <div>
              <CardTitle className="text-sm">AI Ответ</CardTitle>
              <CardDescription className="text-xs">
                Для {contactName}
              </CardDescription>
            </div>
          </div>
          <Badge variant="secondary">{style}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Editable response */}
        <div className="relative">
          <Textarea
            value={text}
            onChange={(e) => handleTextChange(e.target.value)}
            placeholder="Текст ответа..."
            className="min-h-[100px] resize-none pr-10"
            disabled={isLoading}
          />
          {isEdited && (
            <Badge
              variant="outline"
              className="absolute right-2 top-2 text-xs"
            >
              Изменено
            </Badge>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            {onRegenerate && (
              <Button
                variant="outline"
                size="sm"
                onClick={onRegenerate}
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                ) : (
                  <RefreshCw className="mr-2 size-4" />
                )}
                Другой вариант
              </Button>
            )}
          </div>

          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={onCancel}>
              <X className="mr-2 size-4" />
              Отмена
            </Button>
            <Button size="sm" onClick={handleSend} disabled={!text.trim() || isLoading}>
              <Send className="mr-2 size-4" />
              Отправить
            </Button>
          </div>
        </div>

        {/* Info */}
        <p className="text-xs text-muted-foreground">
          AI адаптировал ответ под стиль общения с {contactName}.
          Вы можете отредактировать перед отправкой.
        </p>
      </CardContent>
    </Card>
  )
}

/**
 * Компактная версия для быстрого подтверждения
 */
export function AIQuickPrompter({
  text,
  onConfirm,
  onReject,
  onEdit,
  isLoading,
}: {
  text: string
  onConfirm: () => void
  onReject: () => void
  onEdit: () => void
  isLoading?: boolean
}) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 p-2">
      <Bot className="size-4 shrink-0 text-primary" />
      <p className="flex-1 truncate text-sm">{text}</p>
      <div className="flex gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onEdit}
          title="Редактировать"
        >
          ✏️
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onReject}
          disabled={isLoading}
          title="Отклонить"
        >
          <X className="size-4 text-destructive" />
        </Button>
        <Button
          variant="default"
          size="icon-sm"
          onClick={onConfirm}
          disabled={isLoading}
          title="Отправить"
        >
          {isLoading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Check className="size-4" />
          )}
        </Button>
      </div>
    </div>
  )
}
