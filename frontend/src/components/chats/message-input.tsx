"use client"

import { useState, useRef, type KeyboardEvent } from "react"
import { Send, Paperclip, Smile, X, Mic, Bot } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { useChatStore } from "@/stores/chat-store"
import type { AISuggestion } from "@/types"

interface MessageInputProps {
  onSend: (text: string) => void
  onTyping?: () => void
  disabled?: boolean
  aiSuggestions?: AISuggestion[]
  onSelectSuggestion?: (suggestion: AISuggestion) => void
  className?: string
}

const EMOJI_LIST = ["👍", "❤️", "😂", "😮", "😢", "🙏", "🔥", "👏", "🎉", "✅"]

export function MessageInput({
  onSend,
  onTyping,
  disabled = false,
  aiSuggestions = [],
  onSelectSuggestion,
  className,
}: MessageInputProps) {
  const [text, setText] = useState("")
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const replyTo = useChatStore((s) => s.replyTo)
  const clearReplyTo = useChatStore((s) => s.clearReplyTo)

  const handleSend = () => {
    const trimmed = text.trim()
    if (!trimmed || disabled) return

    onSend(trimmed)
    setText("")
    textareaRef.current?.focus()
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleChange = (value: string) => {
    setText(value)
    onTyping?.()
  }

  const insertEmoji = (emoji: string) => {
    setText((prev) => prev + emoji)
    textareaRef.current?.focus()
  }

  return (
    <div className={cn("border-t bg-background p-3", className)}>
      {/* Reply Preview */}
      {replyTo && (
        <div className="mb-2 flex items-center gap-2 rounded-lg bg-muted p-2">
          <div className="flex-1 border-l-2 border-primary pl-2">
            <p className="text-xs font-medium">
              Ответ {replyTo.is_from_me ? "себе" : ""}
            </p>
            <p className="line-clamp-1 text-xs text-muted-foreground">
              {replyTo.text}
            </p>
          </div>
          <Button variant="ghost" size="icon-sm" onClick={clearReplyTo}>
            <X className="size-4" />
          </Button>
        </div>
      )}

      {/* AI Suggestions */}
      {aiSuggestions.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Bot className="size-3" />
            AI:
          </span>
          {aiSuggestions.map((suggestion) => (
            <Button
              key={suggestion.id}
              variant="outline"
              size="sm"
              className="h-auto py-1 text-xs"
              onClick={() => onSelectSuggestion?.(suggestion)}
            >
              {suggestion.text.slice(0, 50)}
              {suggestion.text.length > 50 && "..."}
            </Button>
          ))}
        </div>
      )}

      {/* Input Area */}
      <div className="flex items-end gap-2">
        {/* Attachment Button */}
        <Button variant="ghost" size="icon" disabled={disabled}>
          <Paperclip className="size-5" />
        </Button>

        {/* Text Input */}
        <div className="relative flex-1">
          <Textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => handleChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Написать сообщение..."
            disabled={disabled}
            className="min-h-[40px] max-h-[120px] resize-none pr-10"
            rows={1}
          />
          {/* Emoji Picker */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                className="absolute bottom-1.5 right-1.5"
                disabled={disabled}
              >
                <Smile className="size-5 text-muted-foreground" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-2" align="end">
              <div className="flex gap-1">
                {EMOJI_LIST.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => insertEmoji(emoji)}
                    className="rounded p-1.5 text-lg hover:bg-muted"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>
        </div>

        {/* Send / Voice Button */}
        {text.trim() ? (
          <Button onClick={handleSend} disabled={disabled}>
            <Send className="size-5" />
          </Button>
        ) : (
          <Button variant="ghost" size="icon" disabled={disabled}>
            <Mic className="size-5" />
          </Button>
        )}
      </div>
    </div>
  )
}
