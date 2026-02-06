"use client"

import { useEffect, useRef } from "react"
import { useParams } from "next/navigation"
import { toast } from "sonner"

import { ScrollArea } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import { ChatHeader } from "@/components/chats/chat-header"
import { MessageBubble, DateDivider } from "@/components/chats/message-bubble"
import { MessageInput } from "@/components/chats/message-input"
import { useChatStore } from "@/stores/chat-store"
import { useChat, useMarkAsRead, useMessages, useMuteChat, useSendMessage } from "@/hooks/use-chats"
import type { Message, AISuggestion } from "@/types"

export default function ChatDetailPage() {
  const params = useParams()
  const chatId = params.id as string
  const scrollRef = useRef<HTMLDivElement>(null)

  const setActiveChat = useChatStore((s) => s.setActiveChat)
  const setReplyTo = useChatStore((s) => s.setReplyTo)
  const aiSuggestions = useChatStore((s) => s.aiSuggestions)
  const clearAISuggestions = useChatStore((s) => s.clearAISuggestions)

  const { data: chat, isLoading: chatLoading } = useChat(chatId)
  const { data: messagesPages, isLoading: messagesLoading } = useMessages(chatId, 50)
  const sendMessage = useSendMessage()
  const markAsRead = useMarkAsRead()
  const muteChat = useMuteChat()

  const messages = (messagesPages?.pages || []).flat()

  useEffect(() => {
    setActiveChat(chatId)

    return () => {
      setActiveChat(null)
      clearAISuggestions()
    }
  }, [chatId, setActiveChat, clearAISuggestions])

  useEffect(() => {
    if (chat?.unread_count && chat.unread_count > 0) {
      markAsRead.mutate(chatId)
    }
  }, [chat?.unread_count, chatId, markAsRead])

  // Scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSend = async (text: string) => {
    try {
      await sendMessage.mutateAsync({ chat_id: chatId, text })
      clearAISuggestions()
    } catch (e: any) {
      toast.error(e?.message || "Не удалось отправить сообщение")
    }
  }

  const handleReply = (message: Message) => {
    setReplyTo(message)
  }

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success("Скопировано")
  }

  const handleSelectSuggestion = (suggestion: AISuggestion) => {
    handleSend(suggestion.text)
  }

  const handleMute = (muted: boolean) => {
    muteChat.mutate({ chatId, muted })
  }

  const handleArchive = (archived: boolean) => {
    toast.message("Архивация пока не реализована")
  }

  if (chatLoading || messagesLoading) {
    return <ChatDetailSkeleton />
  }
  if (!chat) return <ChatDetailSkeleton />

  // Group messages by date
  const groupedMessages = groupMessagesByDate(messages)

  return (
    <div className="flex h-[calc(100vh-3.5rem-4rem)] flex-col md:h-[calc(100vh-3.5rem)]">
      {/* Header */}
      <ChatHeader
        chat={chat}
        onMute={handleMute}
        onArchive={handleArchive}
      />

      {/* Messages */}
      <ScrollArea ref={scrollRef} className="flex-1 p-4">
        <div className="mx-auto max-w-3xl space-y-4">
          {groupedMessages.map(({ date, messages: dateMessages }) => (
            <div key={date}>
              <DateDivider date={date} />
              <div className="space-y-2">
                {dateMessages.map((message, idx) => {
                  // Show avatar only for first message in a sequence from same sender
                  const prevMessage = dateMessages[idx - 1]
                  const showAvatar =
                    !message.is_from_me &&
                    (!prevMessage || prevMessage.is_from_me)

                  return (
                    <MessageBubble
                      key={message.id}
                      message={message}
                      contactName={chat.contact_name}
                      contactAvatar={chat.contact_avatar}
                      showAvatar={showAvatar}
                      onReply={handleReply}
                      onCopy={handleCopy}
                    />
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Input */}
      <MessageInput
        onSend={handleSend}
        aiSuggestions={aiSuggestions}
        onSelectSuggestion={handleSelectSuggestion}
      />
    </div>
  )
}

function groupMessagesByDate(messages: Message[]) {
  const groups: { date: string; messages: Message[] }[] = []
  let currentDate = ""

  for (const message of messages) {
    const messageDate = new Date(message.timestamp).toDateString()
    if (messageDate !== currentDate) {
      currentDate = messageDate
      groups.push({ date: message.timestamp, messages: [message] })
    } else {
      groups[groups.length - 1].messages.push(message)
    }
  }

  return groups
}

function ChatDetailSkeleton() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b p-4">
        <Skeleton className="size-10 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      <div className="flex-1 space-y-4 p-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className={`flex ${i % 2 === 0 ? "justify-start" : "justify-end"}`}
          >
            <Skeleton className="h-12 w-48 rounded-2xl" />
          </div>
        ))}
      </div>
      <div className="border-t p-4">
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  )
}
