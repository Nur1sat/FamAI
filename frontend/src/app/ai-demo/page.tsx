'use client'

import { AIChat } from '@/components/ai'
import { useAIChat } from '@/hooks/use-ai'

export default function AIDemoPage() {
  const { messages, sendMessage, clearHistory, isLoading } = useAIChat()

  const handleContactClick = (contactId: string) => {
    console.log('Contact clicked:', contactId)
    alert(`Открыть контакт: ${contactId}`)
  }

  const handleGiftClick = (giftId: string) => {
    console.log('Gift clicked:', giftId)
    alert(`Выбран подарок: ${giftId}`)
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold md:text-3xl">AI Chat Demo</h1>
          <p className="text-muted-foreground">
            Sprint 6 - AI Ассистент (Frontend 2)
          </p>
        </div>

        <div className="h-[600px]">
          <AIChat
            messages={messages}
            onSendMessage={sendMessage}
            onClearHistory={clearHistory}
            isLoading={isLoading}
            onContactClick={handleContactClick}
            onGiftClick={handleGiftClick}
          />
        </div>

        <div className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
          <p>
            🔧 <strong>Demo Mode:</strong> Попробуйте: "Что сегодня?", "Найди контакты", "Подбери подарок"
          </p>
        </div>
      </div>
    </div>
  )
}
