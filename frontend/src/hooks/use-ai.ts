'use client'

import { useCallback, useState } from 'react'

import { api } from '@/lib/api'
import type { AIMessage, AIDailyDigest, AIGiftSuggestion, ContactAnalysis } from '@/types/ai'

function toChatMessages(messages: AIMessage[]): Array<{ role: string; content: string }> {
  return messages.map((m) => ({ role: m.role, content: m.content }))
}

export function useAIChat() {
  const [messages, setMessages] = useState<AIMessage[]>([])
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

      try {
        const result = await api.post<{ reply: string }>('/ai/chat', {
          messages: toChatMessages([...messages, userMessage]),
          prompt: content,
        })

        if (!result.success) throw new Error(result.error.message)

        const assistantMessage: AIMessage = {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          content: result.data.reply,
          timestamp: new Date().toISOString(),
        }

        setMessages((prev) => [...prev, assistantMessage])
        return assistantMessage
      } catch (err) {
        const assistantMessage: AIMessage = {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          content: err instanceof Error ? err.message : 'AI request failed',
          timestamp: new Date().toISOString(),
        }
        setMessages((prev) => [...prev, assistantMessage])
        return assistantMessage
      } finally {
        setIsLoading(false)
      }
    },
    [messages]
  )

  const clearHistory = useCallback(() => {
    setMessages([])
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
    try {
      const result = await api.get<{ items: any[] }>('/ai/digest?limit=1')
      if (!result.success) throw new Error(result.error.message)
      const doc = result.data.items?.[0]
      const summary = typeof doc?.summary === 'string' ? doc.summary : ''
      const date = typeof doc?.date === 'string' ? doc.date : new Date().toISOString()

      return {
        date,
        summary,
        highlights: [],
        contacts_needing_attention: [],
        upcoming_events: [],
        tasks_due: [],
      }
    } finally {
      setIsLoading(false)
    }
  }, [])

  return { getDigest, isLoading }
}

export function useAIGiftSuggestions() {
  const [isLoading, setIsLoading] = useState(false)

  const suggestGifts = useCallback(async (contactId: string, budget?: string): Promise<AIGiftSuggestion[]> => {
    setIsLoading(true)
    try {
      const result = await api.post<{ gifts: any[] }>('/ai/suggest-gifts', { contact_id: contactId, budget })
      if (!result.success) throw new Error(result.error.message)
      return (result.data.gifts || []).map((g, idx) => ({
        id: String(g?.id ?? `gift-${idx}`),
        name: String(g?.name ?? ''),
        description: typeof g?.description === 'string' ? g.description : '',
        price_range: typeof g?.price_range === 'string' ? g.price_range : '',
        reason: typeof g?.reason === 'string' ? g.reason : '',
      }))
    } finally {
      setIsLoading(false)
    }
  }, [])

  return { suggestGifts, isLoading }
}

export function useContactAnalysis() {
  const [isLoading, setIsLoading] = useState(false)

  const analyzeContact = useCallback(async (contactId: string): Promise<ContactAnalysis> => {
    setIsLoading(true)
    try {
      const result = await api.post<any>('/ai/analyze-contact', { contact_id: contactId })
      if (!result.success) throw new Error(result.error.message)

      const summary = typeof result.data?.summary === 'string' ? result.data.summary : ''
      const tips = Array.isArray(result.data?.relationship_tips) ? result.data.relationship_tips : []
      const steps = Array.isArray(result.data?.next_steps) ? result.data.next_steps : []
      const suggestions = [...tips, ...steps].filter((x) => typeof x === 'string')

      return {
        contact_id: contactId,
        communication_style: summary,
        interests: [],
        relationship_strength: 'medium',
        suggestions,
      }
    } finally {
      setIsLoading(false)
    }
  }, [])

  return { analyzeContact, isLoading }
}

