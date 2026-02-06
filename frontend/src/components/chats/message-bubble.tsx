"use client"

import { useEffect, useMemo, useState } from "react"
import { Check, CheckCheck, Clock, AlertCircle, Bot, Reply } from "lucide-react"

import { cn, formatTime } from "@/lib/utils"
import { api } from "@/lib/api"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import type { Message, MessageStatus } from "@/types"

interface MessageBubbleProps {
  message: Message
  contactName?: string
  contactAvatar?: string
  showAvatar?: boolean
  onReply?: (message: Message) => void
  onCopy?: (text: string) => void
}

export function MessageBubble({
  message,
  contactName,
  contactAvatar,
  showAvatar = true,
  onReply,
  onCopy,
}: MessageBubbleProps) {
  const isFromMe = message.is_from_me
  const messageType = message.type || "text"

  const shouldFetchMedia = useMemo(() => {
    return messageType === "image" || messageType === "audio" || messageType === "video" || messageType === "document"
  }, [messageType])

  const [mediaUrl, setMediaUrl] = useState<string | null>(null)
  const [mediaError, setMediaError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    if (!shouldFetchMedia) return

    setMediaError(null)
    setMediaUrl(null)

    ;(async () => {
      const res = await api.get<{ data_url: string; mime_type?: string | null }>(`/messages/${message.id}/media`)
      if (cancelled) return
      if (res.success) setMediaUrl(res.data.data_url)
      else setMediaError(res.error.message)
    })()

    return () => {
      cancelled = true
    }
  }, [message.id, shouldFetchMedia])

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <div
          className={cn(
            "group flex items-end gap-2",
            isFromMe ? "flex-row-reverse" : "flex-row"
          )}
        >
          {/* Avatar */}
          {!isFromMe && showAvatar && (
            <Avatar className="size-8 shrink-0">
              <AvatarImage src={contactAvatar} />
              <AvatarFallback className="bg-gradient-to-br from-indigo-400 to-violet-500 text-xs text-white">
                {contactName?.slice(0, 2).toUpperCase() || "?"}
              </AvatarFallback>
            </Avatar>
          )}

          {/* Bubble */}
          <div
            className={cn(
              "relative max-w-[80%] rounded-2xl px-4 py-2 md:max-w-[60%]",
              isFromMe
                ? "rounded-br-md bg-primary text-primary-foreground"
                : "rounded-bl-md bg-muted"
            )}
          >
            {/* Reply preview */}
            {message.reply_to && (
              <div
                className={cn(
                  "mb-2 rounded-lg border-l-2 pl-2 text-xs",
                  isFromMe
                    ? "border-primary-foreground/50 text-primary-foreground/80"
                    : "border-muted-foreground text-muted-foreground"
                )}
              >
                <Reply className="mb-0.5 inline size-3" />
                <span className="line-clamp-1 italic">Ответ на сообщение</span>
              </div>
            )}

            {/* Message content */}
            {messageType === "image" && (
              <div className="space-y-2">
                {mediaUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={mediaUrl} alt="Image" className="max-h-80 w-auto rounded-lg" />
                ) : (
                  <p className="text-sm">{mediaError ? `Media error: ${mediaError}` : "Loading image..."}</p>
                )}
                {message.text && message.text !== "[Image]" && (
                  <p className="whitespace-pre-wrap break-words text-sm">{message.text}</p>
                )}
              </div>
            )}

            {messageType === "audio" && (
              <div className="space-y-2">
                {mediaUrl ? (
                  <audio controls src={mediaUrl} className="w-full" />
                ) : (
                  <p className="text-sm">{mediaError ? `Media error: ${mediaError}` : "Loading audio..."}</p>
                )}
                {message.text && message.text !== "[Voice message]" && (
                  <p className="whitespace-pre-wrap break-words text-sm">{message.text}</p>
                )}
              </div>
            )}

            {messageType === "video" && (
              <div className="space-y-2">
                {mediaUrl ? (
                  <video controls src={mediaUrl} className="max-h-80 w-full rounded-lg" />
                ) : (
                  <p className="text-sm">{mediaError ? `Media error: ${mediaError}` : "Loading video..."}</p>
                )}
                {message.text && message.text !== "[Video]" && (
                  <p className="whitespace-pre-wrap break-words text-sm">{message.text}</p>
                )}
              </div>
            )}

            {messageType === "document" && (
              <div className="space-y-2">
                {mediaUrl ? (
                  <a
                    href={mediaUrl}
                    className={cn(
                      "inline-flex items-center rounded-md px-3 py-2 text-sm underline underline-offset-2",
                      isFromMe ? "text-primary-foreground" : "text-foreground"
                    )}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {message.media?.file_name || "Download document"}
                  </a>
                ) : (
                  <p className="text-sm">{mediaError ? `Media error: ${mediaError}` : "Loading document..."}</p>
                )}
                {message.text && message.text !== "[Document]" && (
                  <p className="whitespace-pre-wrap break-words text-sm">{message.text}</p>
                )}
              </div>
            )}

            {messageType === "text" && <p className="whitespace-pre-wrap break-words text-sm">{message.text}</p>}

            {/* Meta info */}
            <div
              className={cn(
                "mt-1 flex items-center justify-end gap-1 text-[10px]",
                isFromMe ? "text-primary-foreground/70" : "text-muted-foreground"
              )}
            >
              {message.is_ai_generated && (
                <span title="AI сгенерировано">
                  <Bot className="size-3" />
                </span>
              )}
              <span>{formatTime(message.timestamp)}</span>
              {isFromMe && message.status && <MessageStatusIcon status={message.status} />}
            </div>
          </div>

          {/* Quick Reply Button (shown on hover) */}
          <Button
            variant="ghost"
            size="icon-sm"
            className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
            onClick={() => onReply?.(message)}
          >
            <Reply className="size-4" />
          </Button>
        </div>
      </ContextMenuTrigger>

      <ContextMenuContent>
        <ContextMenuItem onClick={() => onReply?.(message)}>
          <Reply className="mr-2 size-4" />
          Ответить
        </ContextMenuItem>
        <ContextMenuItem onClick={() => message.text && onCopy?.(message.text)}>
          Копировать текст
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem className="text-muted-foreground">
          {formatTime(message.timestamp)}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}

function MessageStatusIcon({ status }: { status: MessageStatus }) {
  switch (status) {
    case "sending":
      return <Clock className="size-3" />
    case "sent":
      return <Check className="size-3" />
    case "delivered":
      return <CheckCheck className="size-3" />
    case "read":
      return <CheckCheck className="size-3 text-blue-400" />
    case "failed":
      return <AlertCircle className="size-3 text-destructive" />
    default:
      return null
  }
}

/**
 * Системное сообщение (дата, инфо)
 */
export function SystemMessage({ text }: { text: string }) {
  return (
    <div className="flex justify-center py-2">
      <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
        {text}
      </span>
    </div>
  )
}

/**
 * Разделитель по дате
 */
export function DateDivider({ date }: { date: string }) {
  const d = new Date(date)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  let dateText: string
  if (d.toDateString() === today.toDateString()) {
    dateText = "Сегодня"
  } else if (d.toDateString() === yesterday.toDateString()) {
    dateText = "Вчера"
  } else {
    dateText = d.toLocaleDateString("ru-RU", { day: "numeric", month: "long" })
  }

  return <SystemMessage text={dateText} />
}
