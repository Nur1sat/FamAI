"use client"

import Link from "next/link"
import {
  ArrowLeft,
  Phone,
  Video,
  MoreVertical,
  User,
  BellOff,
  Bell,
  Archive,
  Trash2,
} from "lucide-react"

import { cn } from "@/lib/utils"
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
import type { Chat } from "@/types"

interface ChatHeaderProps {
  chat: Chat
  isTyping?: boolean
  onMute?: (muted: boolean) => void
  onArchive?: (archived: boolean) => void
  className?: string
}

export function ChatHeader({
  chat,
  isTyping = false,
  onMute,
  onArchive,
  className,
}: ChatHeaderProps) {
  const initials = (chat.contact_name || "")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "?"

  return (
    <header
      className={cn(
        "flex items-center gap-3 border-b bg-background px-4 py-3",
        className
      )}
    >
      {/* Back Button (mobile) */}
      <Button variant="ghost" size="icon" className="md:hidden" asChild>
        <Link href={ROUTES.CHATS}>
          <ArrowLeft className="size-5" />
        </Link>
      </Button>

      {/* Avatar & Info */}
      <Link
        href={`${ROUTES.CONTACTS}/${chat.contact_id}`}
        className="flex min-w-0 flex-1 items-center gap-3"
      >
        <Avatar className="size-10">
          <AvatarImage src={chat.contact_avatar} alt={chat.contact_name} />
          <AvatarFallback className="bg-gradient-to-br from-indigo-400 to-violet-500 text-sm text-white">
            {initials}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="truncate font-semibold">{chat.contact_name}</h2>
            {chat.is_muted && <BellOff className="size-4 text-muted-foreground" />}
            {chat.auto_reply_enabled && (
              <Badge variant="secondary" className="text-xs">
                AI
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {isTyping ? (
              <span className="text-green-500">печатает...</span>
            ) : (
              chat.contact_phone
            )}
          </p>
        </div>
      </Link>

      {/* Actions */}
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" className="hidden sm:inline-flex">
          <Phone className="size-5" />
        </Button>
        <Button variant="ghost" size="icon" className="hidden sm:inline-flex">
          <Video className="size-5" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreVertical className="size-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href={`${ROUTES.CONTACTS}/${chat.contact_id}`}>
                <User className="mr-2 size-4" />
                Профиль контакта
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onMute?.(!chat.is_muted)}>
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
            <DropdownMenuItem onClick={() => onArchive?.(true)}>
              <Archive className="mr-2 size-4" />
              Архивировать
            </DropdownMenuItem>
            <DropdownMenuItem className="text-destructive focus:text-destructive">
              <Trash2 className="mr-2 size-4" />
              Удалить чат
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
