"use client"

import { create } from "zustand"
import type { ChatFilters, Message, AISuggestion } from "@/types"

interface ChatState {
  activeChatId: string | null
  filters: ChatFilters
  replyTo: Message | null
  aiSuggestions: AISuggestion[]
  isTyping: boolean
}

interface ChatActions {
  setActiveChat: (id: string | null) => void
  setFilters: (filters: Partial<ChatFilters>) => void
  resetFilters: () => void
  setReplyTo: (message: Message | null) => void
  clearReplyTo: () => void
  setAISuggestions: (suggestions: AISuggestion[]) => void
  clearAISuggestions: () => void
  setIsTyping: (typing: boolean) => void
}

type ChatStore = ChatState & ChatActions

const defaultFilters: ChatFilters = {
  archived: false,
}

export const useChatStore = create<ChatStore>((set) => ({
  activeChatId: null,
  filters: defaultFilters,
  replyTo: null,
  aiSuggestions: [],
  isTyping: false,

  setActiveChat: (activeChatId) => set({ activeChatId }),

  setFilters: (newFilters) =>
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    })),

  resetFilters: () => set({ filters: defaultFilters }),

  setReplyTo: (replyTo) => set({ replyTo }),
  clearReplyTo: () => set({ replyTo: null }),

  setAISuggestions: (aiSuggestions) => set({ aiSuggestions }),
  clearAISuggestions: () => set({ aiSuggestions: [] }),

  setIsTyping: (isTyping) => set({ isTyping }),
}))
