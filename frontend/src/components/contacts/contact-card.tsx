"use client"

import Link from "next/link"
import { MoreHorizontal, MessageSquare, Pause, Play, Trash2 } from "lucide-react"

import { cn, formatPhone } from "@/lib/utils"
import { Card, CardContent } from "@/components/ui/card"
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
import { WarmthIndicator } from "@/components/contacts/warmth-indicator"
import { ROUTES } from "@/lib/constants"
import type { ContactListItem } from "@/types"

interface ContactCardProps {
  contact: ContactListItem
  onPause?: (id: string) => void
  onResume?: (id: string) => void
  onDelete?: (id: string) => void
  className?: string
}

export function ContactCard({
  contact,
  onPause,
  onResume,
  onDelete,
  className,
}: ContactCardProps) {
  const initials = contact.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  const daysInactive = contact.warmth.last_interaction
    ? Math.floor(
        (Date.now() - new Date(contact.warmth.last_interaction).getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : undefined

  return (
    <Card
      className={cn(
        "group transition-all hover:shadow-md",
        contact.is_paused && "opacity-60",
        className
      )}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Link href={`${ROUTES.CONTACTS}/${contact.id}`} className="shrink-0">
            <Avatar className="size-12">
              <AvatarImage src={contact.avatar_url} alt={contact.name} />
              <AvatarFallback className="bg-gradient-to-br from-indigo-400 to-violet-500 text-sm text-white">
                {initials}
              </AvatarFallback>
            </Avatar>
          </Link>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <Link
                href={`${ROUTES.CONTACTS}/${contact.id}`}
                className="truncate font-medium hover:underline"
              >
                {contact.name}
              </Link>
              <WarmthIndicator
                status={contact.warmth.status}
                daysInactive={daysInactive}
                score={contact.warmth.score}
              />
              {contact.is_paused && (
                <Badge variant="secondary" className="text-xs">
                  Пауза
                </Badge>
              )}
            </div>

            <p className="mt-0.5 text-sm text-muted-foreground">
              {formatPhone(contact.phone)}
            </p>

            {contact.tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {contact.tags.slice(0, 3).map((tag) => (
                  <Badge key={tag} variant="outline" className="text-xs">
                    {tag}
                  </Badge>
                ))}
                {contact.tags.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{contact.tags.length - 3}
                  </Badge>
                )}
              </div>
            )}
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                className="opacity-0 group-hover:opacity-100"
              >
                <MoreHorizontal className="size-4" />
                <span className="sr-only">Меню</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={`${ROUTES.CHATS}?contact=${contact.id}`}>
                  <MessageSquare className="mr-2 size-4" />
                  Написать
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {contact.is_paused ? (
                <DropdownMenuItem onClick={() => onResume?.(contact.id)}>
                  <Play className="mr-2 size-4" />
                  Возобновить
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem onClick={() => onPause?.(contact.id)}>
                  <Pause className="mr-2 size-4" />
                  Поставить на паузу
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onDelete?.(contact.id)}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 size-4" />
                Удалить
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardContent>
    </Card>
  )
}

/**
 * List view вариант карточки
 */
export function ContactListItem({
  contact,
  onPause,
  onResume,
  onDelete,
  className,
}: ContactCardProps) {
  const initials = contact.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  return (
    <div
      className={cn(
        "group flex items-center gap-4 rounded-lg border p-3 transition-colors hover:bg-muted/50",
        contact.is_paused && "opacity-60",
        className
      )}
    >
      <Link href={`${ROUTES.CONTACTS}/${contact.id}`} className="shrink-0">
        <Avatar>
          <AvatarImage src={contact.avatar_url} alt={contact.name} />
          <AvatarFallback className="bg-gradient-to-br from-indigo-400 to-violet-500 text-sm text-white">
            {initials}
          </AvatarFallback>
        </Avatar>
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <Link
            href={`${ROUTES.CONTACTS}/${contact.id}`}
            className="truncate font-medium hover:underline"
          >
            {contact.name}
          </Link>
          <WarmthIndicator status={contact.warmth.status} size="sm" />
        </div>
        <p className="text-sm text-muted-foreground">{formatPhone(contact.phone)}</p>
      </div>

      <div className="hidden flex-wrap gap-1 sm:flex">
        {contact.tags.slice(0, 2).map((tag) => (
          <Badge key={tag} variant="outline" className="text-xs">
            {tag}
          </Badge>
        ))}
      </div>

      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon-sm" asChild>
          <Link href={`${ROUTES.CHATS}?contact=${contact.id}`}>
            <MessageSquare className="size-4" />
          </Link>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="opacity-0 group-hover:opacity-100"
            >
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {contact.is_paused ? (
              <DropdownMenuItem onClick={() => onResume?.(contact.id)}>
                <Play className="mr-2 size-4" />
                Возобновить
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem onClick={() => onPause?.(contact.id)}>
                <Pause className="mr-2 size-4" />
                Пауза
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDelete?.(contact.id)}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="mr-2 size-4" />
              Удалить
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
