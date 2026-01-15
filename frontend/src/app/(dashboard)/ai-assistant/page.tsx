"use client"

import { useRouter } from "next/navigation"
import { AIChat } from "@/components/ai"
import { useAIChat } from "@/hooks/use-ai"

export default function AIAssistantPage() {
  const router = useRouter()
  const { messages, sendMessage, clearHistory, isLoading } = useAIChat()

  const handleContactClick = (contactId: string) => {
    router.push(`/contacts/${contactId}`)
  }

  const handleGiftClick = (giftId: string) => {
    // TODO: Navigate to gift details or contact page
    console.log("Gift clicked:", giftId)
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem-4rem)] flex-col md:h-[calc(100vh-3.5rem)]">
      <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
        <div>
          <h1 className="text-2xl font-bold">AI Ассистент</h1>
          <p className="text-muted-foreground">
            Получите помощь в управлении контактами, подборе подарков и анализе общения
          </p>
        </div>

        <div className="flex flex-1">
          <AIChat
            messages={messages}
            onSendMessage={sendMessage}
            onClearHistory={clearHistory}
            isLoading={isLoading}
            onContactClick={handleContactClick}
            onGiftClick={handleGiftClick}
            className="h-full"
          />
        </div>
      </div>
    </div>
  )
}
