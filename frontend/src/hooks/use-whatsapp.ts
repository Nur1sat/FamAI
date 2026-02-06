"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/api"
import type { WhatsAppInstance, WhatsAppQR, WhatsAppStats, WhatsAppStatus } from "@/types"

const WHATSAPP_KEY = "whatsapp"

interface BackendWhatsAppStatus {
  connected: boolean
  state: string
  instance_name?: string | null
  phone_number?: string | null
}

function mapStatus(s: BackendWhatsAppStatus): WhatsAppInstance {
  const status: WhatsAppStatus = s.connected
    ? "connected"
    : s.state === "connecting"
      ? "connecting"
      : "disconnected"

  return {
    id: s.instance_name || "whatsapp",
    status,
    phone_number: s.phone_number || undefined,
    name: s.instance_name || undefined,
  }
}

/**
 * Хук для получения статуса WhatsApp
 */
export function useWhatsAppStatus() {
  return useQuery({
    queryKey: [WHATSAPP_KEY, "status"],
    queryFn: async () => {
      const result = await api.get<BackendWhatsAppStatus>("/whatsapp/status")

      if (result.success) {
        return mapStatus(result.data)
      }

      throw new Error(result.error.message)
    },
    refetchInterval: 10000, // Опрашиваем каждые 10 секунд
    enabled: api.isAuthenticated(),
  })
}

/**
 * Хук для получения QR-кода
 */
export function useWhatsAppQR() {
  return useQuery({
    queryKey: [WHATSAPP_KEY, "qr"],
    queryFn: async () => {
      const result = await api.get<{ qr_code?: string | null }>("/whatsapp/qr")

      if (result.success) {
        return {
          qr_code: result.data.qr_code || "",
          expires_at: new Date(Date.now() + 60_000).toISOString(),
        } satisfies WhatsAppQR
      }

      throw new Error(result.error.message)
    },
    refetchInterval: 20000, // QR обновляется каждые 20 секунд
    enabled: false, // Включается вручную
  })
}

/**
 * Хук для подключения WhatsApp
 */
export function useConnectWhatsApp() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const result = await api.get<{ qr_code?: string | null }>("/whatsapp/qr")

      if (result.success) {
        return {
          qr_code: result.data.qr_code || "",
          expires_at: new Date(Date.now() + 60_000).toISOString(),
        } satisfies WhatsAppQR
      }

      throw new Error(result.error.message)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [WHATSAPP_KEY] })
    },
  })
}

/**
 * Хук для отключения WhatsApp
 */
export function useDisconnectWhatsApp() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const result = await api.post<{ message?: string }>("/whatsapp/disconnect")

      if (result.success) {
        return { success: true }
      }

      throw new Error(result.error.message)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [WHATSAPP_KEY] })
    },
  })
}

/**
 * Хук для получения статистики WhatsApp
 */
export function useWhatsAppStats() {
  return useQuery({
    queryKey: [WHATSAPP_KEY, "stats"],
    queryFn: async () => {
      const result = await api.get<WhatsAppStats>("/whatsapp/stats")

      if (result.success) {
        return result.data
      }

      throw new Error(result.error.message)
    },
    enabled: api.isAuthenticated(),
  })
}

/**
 * Хук для синхронизации контактов
 */
export function useSyncContacts() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const result = await api.post<{ imported?: number }>("/whatsapp/import-contacts")

      if (result.success) {
        return { synced_count: result.data.imported ?? 0 }
      }

      throw new Error(result.error.message)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] })
      queryClient.invalidateQueries({ queryKey: [WHATSAPP_KEY, "stats"] })
    },
  })
}

/**
 * Sync everything now (contacts + full historic messages) in the background.
 */
export function useSyncAllWhatsApp() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const result = await api.post<{ status: string }>("/whatsapp/sync-now", {
        days: null,
        max_chats: 0,
        max_messages_per_chat: 0,
      })

      if (result.success) return result.data
      throw new Error(result.error.message)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] })
      queryClient.invalidateQueries({ queryKey: ["chats"] })
      queryClient.invalidateQueries({ queryKey: [WHATSAPP_KEY, "stats"] })
      queryClient.invalidateQueries({ queryKey: [WHATSAPP_KEY, "status"] })
    },
  })
}
