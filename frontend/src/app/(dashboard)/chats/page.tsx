"use client"

import { ScrollArea } from "@/components/ui/scroll-area"
import { ChatListItemCard } from "@/components/chats/chat-list-item"
import { ChatSearch } from "@/components/chats/chat-search"
import { useChatStore } from "@/stores/chat-store"
import { EmptyMessages } from "@/components/common"
import { useChats, useMuteChat, usePinChat } from "@/hooks/use-chats"

export default function ChatsPage() {
  const filters = useChatStore((s) => s.filters)
  const activeChatId = useChatStore((s) => s.activeChatId)

  const { data: chats, isLoading, error } = useChats(filters)
  const pinChat = usePinChat()
  const muteChat = useMuteChat()

  const filteredChats = (chats ?? []).sort((a, b) => {
    if (a.is_pinned && !b.is_pinned) return -1
    if (!a.is_pinned && b.is_pinned) return 1
    return new Date(b.last_message_time || 0).getTime() - new Date(a.last_message_time || 0).getTime()
  })

  const handlePin = (id: string, pinned: boolean) => {
    pinChat.mutate({ chatId: id, pinned })
  }

  const handleMute = (id: string, muted: boolean) => {
    muteChat.mutate({ chatId: id, muted })
  }

  const handleArchive = (id: string, archived: boolean) => {
    // Not implemented in backend yet.
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem-4rem)] flex-col md:h-[calc(100vh-3.5rem)]">
      {/* Search */}
      <ChatSearch />

      {/* Chats List */}
      {isLoading ? (
        <div className="p-4 text-sm text-muted-foreground">Загрузка…</div>
      ) : error ? (
        <div className="p-4 text-sm text-destructive">{error.message}</div>
      ) : filteredChats.length === 0 ? (
        <EmptyMessages />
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
