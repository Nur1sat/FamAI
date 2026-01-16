'use client'

import { useState, useCallback } from 'react'
import type {
  AIMessage,
  AIDailyDigest,
  AIGiftSuggestion,
  ContactAnalysis,
  SuggestedContact,
} from '@/types/ai'

// TODO: Заменить на реальные API вызовы с React Query когда будет backend

// Demo AI responses
const DEMO_RESPONSES: Record<string, string> = {
  default: 'Я ваш AI-ассистент FamAI. Чем могу помочь?',
  greeting: 'Привет! Рад вас видеть. Чем могу помочь сегодня?',
  contacts:
    'Я нашёл несколько контактов, которые могут быть вам интересны. Вот они:',
  gifts:
    'Вот несколько идей для подарка, основанных на интересах и предпочтениях:',
  digest: 'Вот ваша сводка за сегодня:',
}

export function useAIChat() {
  const [messages, setMessages] = useState<AIMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content:
        'Привет! Я ваш AI-ассистент FamAI. Могу помочь найти контакты, подобрать подарки или рассказать о сегодняшних делах. Чем могу помочь?',
      timestamp: new Date().toISOString(),
    },
  ])
  const [isLoading, setIsLoading] = useState(false)

  const sendMessage = useCallback(
    async (content: string) => {
      const userMessage: AIMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content,
        timestamp: new Date().toISOString(),
      }
      setMessages((prev) => [...prev, userMessage])
      setIsLoading(true)

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000))

      let response = DEMO_RESPONSES.default
      let suggestedContacts: SuggestedContact[] | undefined
      let suggestedGifts: AIGiftSuggestion[] | undefined

      const lowerContent = content.toLowerCase()

      if (lowerContent.includes('привет') || lowerContent.includes('здравствуй')) {
        response = DEMO_RESPONSES.greeting
      } else if (lowerContent.includes('контакт') || lowerContent.includes('найди')) {
        response = DEMO_RESPONSES.contacts
        suggestedContacts = [
          {
            contact_id: 'c1',
            name: 'Александр Петров',
            phone: '+7 777 123 4567',
            relevance_score: 0.95,
            reason: 'Часто общаетесь, давно не писали',
          },
          {
            contact_id: 'c2',
            name: 'Мария Иванова',
            phone: '+7 777 234 5678',
            relevance_score: 0.82,
            reason: 'День рождения через 5 дней',
          },
        ]
      } else if (lowerContent.includes('подарок') || lowerContent.includes('подбери')) {
        response = DEMO_RESPONSES.gifts
        suggestedGifts = [
          {
            id: 'g1',
            name: 'Книга "Атомные привычки"',
            description: 'Бестселлер о формировании полезных привычек',
            price_range: '1500-2000 ₽',
            reason: 'Интересуется саморазвитием',
          },
          {
            id: 'g2',
            name: 'Беспроводные наушники',
            description: 'Качественный звук для музыки и подкастов',
            price_range: '5000-8000 ₽',
            reason: 'Любит слушать музыку',
          },
        ]
      } else if (
        lowerContent.includes('сводка') ||
        lowerContent.includes('дела') ||
        lowerContent.includes('сегодня')
      ) {
        response =
          '📊 **Сводка на сегодня:**\n\n' +
          '• 3 непрочитанных сообщения\n' +
          '• 2 задачи со сроком сегодня\n' +
          '• 1 встреча в 15:00\n' +
          '• День рождения Марии через 5 дней\n\n' +
          'Рекомендую связаться с Александром - вы давно не общались.'
      }

      const assistantMessage: AIMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: response,
        timestamp: new Date().toISOString(),
        suggested_contacts: suggestedContacts,
        suggested_gifts: suggestedGifts,
      }

      setMessages((prev) => [...prev, assistantMessage])
      setIsLoading(false)

      return assistantMessage
    },
    []
  )

  const clearHistory = useCallback(() => {
    setMessages([
      {
        id: '1',
        role: 'assistant',
        content: 'История очищена. Чем могу помочь?',
        timestamp: new Date().toISOString(),
      },
    ])
  }, [])

  return {
    messages,
    sendMessage,
    clearHistory,
    isLoading,
  }
}

export function useDigest() {
  const [isLoading, setIsLoading] = useState(false)

  const getDigest = useCallback(async (): Promise<AIDailyDigest> => {
    setIsLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 500))
    setIsLoading(false)

    return {
      date: new Date().toISOString(),
      summary: 'Сегодня у вас запланирована 1 встреча и 2 задачи к выполнению.',
      highlights: [
        {
          type: 'message',
          title: '3 новых сообщения',
          description: 'От Александра, Марии и Дмитрия',
        },
        {
          type: 'event',
          title: 'Встреча в 15:00',
          description: 'Созвон с командой',
        },
      ],
      contacts_needing_attention: [
        {
          contact_id: 'c1',
          name: 'Александр Петров',
          days_inactive: 14,
          suggestion: 'Напишите или позвоните',
        },
      ],
      upcoming_events: [
        {
          id: 'e1',
          title: 'День рождения Марии',
          date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
          type: 'birthday',
        },
      ],
      tasks_due: [
        {
          id: 't1',
          title: 'Подготовить отчёт',
          due_date: new Date().toISOString(),
          priority: 'high',
        },
      ],
    }
  }, [])

  return { getDigest, isLoading }
}

export function useAIGiftSuggestions() {
  const [isLoading, setIsLoading] = useState(false)

  const suggestGifts = useCallback(
    async (contactId: string, budget?: string): Promise<AIGiftSuggestion[]> => {
      setIsLoading(true)
      await new Promise((resolve) => setTimeout(resolve, 800))
      setIsLoading(false)

      return [
        {
          id: 'g1',
          name: 'Книга "Атомные привычки"',
          description: 'Бестселлер о формировании полезных привычек',
          price_range: '1500-2000 ₽',
          reason: 'Интересуется саморазвитием',
        },
        {
          id: 'g2',
          name: 'Беспроводные наушники',
          description: 'Качественный звук для музыки',
          price_range: '5000-8000 ₽',
          reason: 'Любит слушать музыку',
        },
        {
          id: 'g3',
          name: 'Подарочный сертификат',
          description: 'В любимый магазин',
          price_range: '3000-5000 ₽',
          reason: 'Универсальный подарок',
        },
      ]
    },
    []
  )

  return { suggestGifts, isLoading }
}

export function useContactAnalysis() {
  const [isLoading, setIsLoading] = useState(false)

  const analyzeContact = useCallback(
    async (contactId: string): Promise<ContactAnalysis> => {
      setIsLoading(true)
      await new Promise((resolve) => setTimeout(resolve, 600))
      setIsLoading(false)

      return {
        contact_id: contactId,
        communication_style: 'Предпочитает короткие сообщения, отвечает быстро',
        interests: ['технологии', 'путешествия', 'книги'],
        relationship_strength: 'strong',
        suggestions: [
          'Поделитесь интересной статьёй о технологиях',
          'Спросите о планах на отпуск',
          'Порекомендуйте книгу',
        ],
      }
    },
    []
  )

  return { analyzeContact, isLoading }
}
