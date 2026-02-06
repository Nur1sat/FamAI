"use client"

import { createContext, useContext, useEffect, type ReactNode } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { useWebSocket, type WSEvent } from "@/lib/websocket"
import { useAuthStore } from "@/stores/auth-store"
import { useChatStore } from "@/stores/chat-store"
import type { AISuggestion } from "@/types"

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8000/ws"

interface WebSocketContextValue {
  status: "connecting" | "connected" | "disconnected" | "error"
  send: (message: { type: string; payload: unknown }) => void
  reconnect: () => void
}

const WebSocketContext = createContext<WebSocketContextValue | null>(null)

export function useWebSocketContext() {
  const context = useContext(WebSocketContext)
  if (!context) {
    throw new Error("useWebSocketContext must be used within WebSocketProvider")
  }
  return context
}

interface WebSocketProviderProps {
  children: ReactNode
}

export function WebSocketProvider({ children }: WebSocketProviderProps) {
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const setAISuggestions = useChatStore((s) => s.setAISuggestions)
  const setIsTyping = useChatStore((s) => s.setIsTyping)

  const handleMessage = (message: { type: string; payload: unknown }) => {
    const event = message as WSEvent
    const payload = event.payload || {}

    switch (event.type) {
      case "message.new":
        // Invalidate chats and messages queries
        queryClient.invalidateQueries({ queryKey: ["chats"] })
        if (payload.chat_id) {
          queryClient.invalidateQueries({
            queryKey: ["messages", payload.chat_id],
          })
        }

        // Show notification if not from me
        if (payload.message && !payload.message.is_from_me) {
          toast.info("Новое сообщение", {
            description: payload.message.text?.slice(0, 50) || "",
          })
        }
        break

      case "chat.typing":
        setIsTyping(payload.is_typing ?? false)
        break

      case "ai.suggestion":
        if (payload.suggestions) {
          const suggestions = payload.suggestions as AISuggestion[]
          setAISuggestions(
            suggestions.map((s) => ({
              ...s,
              style: s.style || "default",
            }))
          )
        }
        break

      case "whatsapp.connected":
        toast.success("WhatsApp подключён")
        queryClient.invalidateQueries({ queryKey: ["whatsapp-status"] })
        break

      case "whatsapp.disconnected":
        toast.error("WhatsApp отключён")
        queryClient.invalidateQueries({ queryKey: ["whatsapp-status"] })
        break

      case "whatsapp.qr":
        // QR code handling is done in WhatsApp settings page
        break

      default:
        // Handle unknown events
        console.log("Unknown WS event:", event)
    }
  }

  const { status, send, reconnect } = useWebSocket({
    url: WS_URL,
    onMessage: handleMessage,
    onConnect: () => {
      console.log("WebSocket connected")
    },
    onDisconnect: () => {
      console.log("WebSocket disconnected")
    },
    onError: (error) => {
      console.error("WebSocket error:", error)
    },
    reconnect: true,
    reconnectAttempts: 10,
    reconnectInterval: 3000,
  })

  // Reconnect when user changes (login/logout)
  useEffect(() => {
    if (user) {
      reconnect()
    }
  }, [user, reconnect])

  return (
    <WebSocketContext.Provider value={{ status, send, reconnect }}>
      {children}
    </WebSocketContext.Provider>
  )
}
