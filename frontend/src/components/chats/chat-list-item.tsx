"use client"

import Link from "next/link"
import {
  MoreHorizontal,
  Pin,
  PinOff,
  BellOff,
  Bell,
  Archive,
  ArchiveRestore,
  Check,
  CheckCheck,
} from "lucide-react"

import { cn, formatRelativeTime } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ROUTES } from "@/lib/constants"
import type { ChatListItem } from "@/types"

interface ChatListItemProps {
  chat: ChatListItem
  isActive?: boolean
  onPin?: (id: string, pinned: boolean) => void
  onMute?: (id: string, muted: boolean) => void
  onArchive?: (id: string, archived: boolean) => void
  className?: string
}

export function ChatListItemCard({
  chat,
  isActive = false,
  onPin,
  onMute,
  onArchive,
  className,
}: ChatListItemProps) {
  const initials = (chat.contact_name || "")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "?"

  return (
    <div
      className={cn(
        "group relative flex items-center gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-muted/50",
        isActive && "bg-muted",
        className
      )}
    >
      <Link
        href={`${ROUTES.CHATS}/${chat.id}`}
        className="absolute inset-0 z-0"
        aria-label={`Чат с ${chat.contact_name}`}
      />

      <Avatar className="size-12 shrink-0">
        <AvatarImage src={chat.contact_avatar} alt={chat.contact_name} />
        <AvatarFallback className="bg-gradient-to-br from-indigo-400 to-violet-500 text-sm text-white">
          {initials}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate font-medium">{chat.contact_name}</span>
          <div className="flex shrink-0 items-center gap-1">
            {chat.is_pinned && <Pin className="size-3 text-muted-foreground" />}
            {chat.is_muted && <BellOff className="size-3 text-muted-foreground" />}
            {chat.last_message_time && (
              <span className="text-xs text-muted-foreground">
                {formatRelativeTime(chat.last_message_time)}
              </span>
            )}
          </div>
        </div>

        <div className="mt-0.5 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1">
            {chat.last_message_is_from_me && (
              <MessageStatus status="read" />
            )}
            <span className="truncate text-sm text-muted-foreground">
              {chat.last_message_text || "Нет сообщений"}
            </span>
          </div>

          {chat.unread_count > 0 && (
            <Badge
              variant="default"
              className={cn(
                "shrink-0 px-1.5 text-xs",
                chat.is_muted && "bg-muted-foreground"
              )}
            >
              {chat.unread_count > 99 ? "99+" : chat.unread_count}
            </Badge>
          )}
        </div>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            className="relative z-10 opacity-0 group-hover:opacity-100"
          >
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => onPin?.(chat.id, !chat.is_pinned)}>
            {chat.is_pinned ? (
              <>
                <PinOff className="mr-2 size-4" />
                Открепить
              </>
            ) : (
              <>
                <Pin className="mr-2 size-4" />
                Закрепить
              </>
            )}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onMute?.(chat.id, !chat.is_muted)}>
            {chat.is_muted ? (
              <>
                <Bell className="mr-2 size-4" />
                Включить звук
              </>
            ) : (
              <>
                <BellOff className="mr-2 size-4" />
                Отключить звук
              </>
            )}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => onArchive?.(chat.id, true)}>
            <Archive className="mr-2 size-4" />
            Архивировать
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

function MessageStatus({ status }: { status: "sending" | "sent" | "delivered" | "read" }) {
  const icons = {
    sending: <div className="size-3 animate-pulse rounded-full bg-muted-foreground" />,
    sent: <Check className="size-3 text-muted-foreground" />,
    delivered: <CheckCheck className="size-3 text-muted-foreground" />,
    read: <CheckCheck className="size-3 text-blue-500" />,
  }

  return <span className="shrink-0">{icons[status]}</span>
}
