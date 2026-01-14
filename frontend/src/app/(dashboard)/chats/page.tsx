"use client"

import { MessageSquare } from "lucide-react"

import { ScrollArea } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import { ChatListItemCard } from "@/components/chats/chat-list-item"
import { ChatSearch } from "@/components/chats/chat-search"
import { useChatStore } from "@/stores/chat-store"
import type { ChatListItem } from "@/types"

// Sample chats for development
const sampleChats: ChatListItem[] = [
  {
    id: "1",
    contact_id: "c1",
    contact_name: "Мама",
    contact_phone: "+77771111111",
    last_message_text: "Как дела, сынок? Что делаешь?",
    last_message_time: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    last_message_is_from_me: false,
    unread_count: 2,
    is_pinned: true,
    is_muted: false,
  },
  {
    id: "2",
    contact_id: "c2",
    contact_name: "Арман Казыбек",
    contact_phone: "+77772222222",
    last_message_text: "Отчёт готов, отправляю через час",
    last_message_time: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    last_message_is_from_me: true,
    unread_count: 0,
    is_pinned: false,
    is_muted: false,
  },
  {
    id: "3",
    contact_id: "c3",
    contact_name: "Алия",
    contact_phone: "+77773333333",
    last_message_text: "Спасибо за помощь! 🙏",
    last_message_time: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    last_message_is_from_me: false,
    unread_count: 1,
    is_pinned: false,
    is_muted: false,
  },
  {
    id: "4",
    contact_id: "c4",
    contact_name: "Данияр",
    contact_phone: "+77774444444",
    last_message_text: "Увидимся в субботу на игре",
    last_message_time: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    last_message_is_from_me: true,
    unread_count: 0,
    is_pinned: false,
    is_muted: true,
  },
  {
    id: "5",
    contact_id: "c5",
    contact_name: "Работа - HR",
    contact_phone: "+77775555555",
    last_message_text: "Документы получены, спасибо",
    last_message_time: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    last_message_is_from_me: true,
    unread_count: 0,
    is_pinned: false,
    is_muted: false,
  },
  {
    id: "6",
    contact_id: "c6",
    contact_name: "Сервис",
    contact_phone: "+77776666666",
    last_message_text: "Ваш заказ готов к выдаче",
    last_message_time: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    last_message_is_from_me: false,
    unread_count: 1,
    is_pinned: false,
    is_muted: false,
  },
]

export default function ChatsPage() {
  const filters = useChatStore((s) => s.filters)
  const activeChatId = useChatStore((s) => s.activeChatId)

  // TODO: Use real API
  // const { data: chats, isLoading } = useChats(filters)

  const filteredChats = sampleChats
    .filter((chat) => {
      if (filters.search) {
        const search = filters.search.toLowerCase()
        if (
          !chat.contact_name.toLowerCase().includes(search) &&
          !chat.last_message_text?.toLowerCase().includes(search)
        ) {
          return false
        }
      }
      if (filters.unread_only && chat.unread_count === 0) return false
      return true
    })
    .sort((a, b) => {
      // Pinned chats first
      if (a.is_pinned && !b.is_pinned) return -1
      if (!a.is_pinned && b.is_pinned) return 1
      // Then by last message time
      return new Date(b.last_message_time || 0).getTime() - new Date(a.last_message_time || 0).getTime()
    })

  const handlePin = (id: string, pinned: boolean) => {
    // pinChat.mutate({ chatId: id, pinned })
  }

  const handleMute = (id: string, muted: boolean) => {
    // muteChat.mutate({ chatId: id, muted })
  }

  const handleArchive = (id: string, archived: boolean) => {
    // archiveChat.mutate({ chatId: id, archived })
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem-4rem)] flex-col md:h-[calc(100vh-3.5rem)]">
      {/* Search */}
      <ChatSearch />

      {/* Chats List */}
      {filteredChats.length === 0 ? (
        <EmptyState hasFilters={!!(filters.search || filters.unread_only)} />
      ) : (
        <ScrollArea className="flex-1">
          <div className="space-y-1 p-3 pt-0">
            {filteredChats.map((chat) => (
              <ChatListItemCard
                key={chat.id}
                chat={chat}
                isActive={chat.id === activeChatId}
                onPin={handlePin}
                onMute={handleMute}
                onArchive={handleArchive}
              />
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  )
}

function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center p-8">
      <div className="flex size-16 items-center justify-center rounded-full bg-muted">
        <MessageSquare className="size-8 text-muted-foreground" />
      </div>
      <h3 className="mt-4 text-lg font-semibold">
        {hasFilters ? "Ничего не найдено" : "Нет чатов"}
      </h3>
      <p className="mt-1 text-center text-sm text-muted-foreground">
        {hasFilters
          ? "Попробуйте изменить критерии поиска"
          : "Начните общение с контактами"}
      </p>
    </div>
  )
}

function ChatsLoading() {
  return (
    <div className="space-y-2 p-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 rounded-lg p-2">
          <Skeleton className="size-12 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-48" />
          </div>
        </div>
      ))}
    </div>
  )
}
