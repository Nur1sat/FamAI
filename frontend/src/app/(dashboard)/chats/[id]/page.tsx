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
import type { Chat, Message, AISuggestion } from "@/types"

// Sample data for development
const sampleChat: Chat = {
  id: "1",
  contact_id: "c1",
  contact_name: "Мама",
  contact_phone: "+77771111111",
  unread_count: 0,
  is_pinned: true,
  is_muted: false,
  is_archived: false,
  auto_reply_enabled: true,
  updated_at: new Date().toISOString(),
}

const sampleMessages: Message[] = [
  {
    id: "m1",
    chat_id: "1",
    text: "Привет, сынок! Как дела?",
    is_from_me: false,
    status: "read",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "m2",
    chat_id: "1",
    text: "Привет, мам! Всё хорошо, работаю над проектом 💻",
    is_from_me: true,
    status: "read",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000 + 5 * 60 * 1000).toISOString(),
  },
  {
    id: "m3",
    chat_id: "1",
    text: "Не забудь поесть! И не сиди допоздна 😊",
    is_from_me: false,
    status: "read",
    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "m4",
    chat_id: "1",
    text: "Хорошо, мам 👍 Скоро закончу и поем",
    is_from_me: true,
    status: "read",
    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000 + 2 * 60 * 1000).toISOString(),
  },
  {
    id: "m5",
    chat_id: "1",
    text: "В субботу приедешь к нам? Папа плов готовит",
    is_from_me: false,
    status: "read",
    timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
  {
    id: "m6",
    chat_id: "1",
    text: "Как дела, сынок? Что делаешь?",
    is_from_me: false,
    status: "read",
    timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
  },
]

const sampleSuggestions: AISuggestion[] = [
  {
    id: "s1",
    text: "Да, мам, обязательно приеду! Соскучился 😊",
    confidence: 0.95,
    style: "warm",
  },
  {
    id: "s2",
    text: "Конечно приеду, ещё и торт куплю!",
    confidence: 0.85,
    style: "friendly",
  },
]

export default function ChatDetailPage() {
  const params = useParams()
  const chatId = params.id as string
  const scrollRef = useRef<HTMLDivElement>(null)

  const setActiveChat = useChatStore((s) => s.setActiveChat)
  const setReplyTo = useChatStore((s) => s.setReplyTo)
  const aiSuggestions = useChatStore((s) => s.aiSuggestions)
  const setAISuggestions = useChatStore((s) => s.setAISuggestions)
  const clearAISuggestions = useChatStore((s) => s.clearAISuggestions)

  // TODO: Use real API
  // const { data: chat, isLoading: chatLoading } = useChat(chatId)
  // const { data: messagesData, isLoading: messagesLoading, fetchNextPage, hasNextPage } = useMessages(chatId)
  // const sendMessage = useSendMessage()
  // const markAsRead = useMarkAsRead()

  const chat = sampleChat
  const messages = sampleMessages

  useEffect(() => {
    setActiveChat(chatId)
    // Simulate AI suggestions
    setAISuggestions(sampleSuggestions)

    return () => {
      setActiveChat(null)
      clearAISuggestions()
    }
  }, [chatId, setActiveChat, setAISuggestions, clearAISuggestions])

  // Scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSend = (text: string) => {
    // sendMessage.mutate({ chat_id: chatId, text })
    toast.success("Сообщение отправлено (демо)")
    clearAISuggestions()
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
    // muteChat.mutate({ chatId, muted })
    toast.success(muted ? "Уведомления отключены" : "Уведомления включены")
  }

  const handleArchive = (archived: boolean) => {
    // archiveChat.mutate({ chatId, archived })
    toast.success("Чат архивирован")
  }

  if (!chat) {
    return <ChatDetailSkeleton />
  }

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
