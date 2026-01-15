"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/api"
import type { WhatsAppInstance, WhatsAppQR, WhatsAppStats } from "@/types"

const WHATSAPP_KEY = "whatsapp"

/**
 * Хук для получения статуса WhatsApp
 */
export function useWhatsAppStatus() {
  return useQuery({
    queryKey: [WHATSAPP_KEY, "status"],
    queryFn: async () => {
      const result = await api.get<WhatsAppInstance>("/whatsapp/status")

      if (result.success) {
        return result.data
      }

      throw new Error(result.error.message)
    },
    refetchInterval: 10000, // Опрашиваем каждые 10 секунд
  })
}

/**
 * Хук для получения QR-кода
 */
export function useWhatsAppQR() {
  return useQuery({
    queryKey: [WHATSAPP_KEY, "qr"],
    queryFn: async () => {
      const result = await api.get<WhatsAppQR>("/whatsapp/qr")

      if (result.success) {
        return result.data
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
      const result = await api.post<WhatsAppQR>("/whatsapp/connect")

      if (result.success) {
        return result.data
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
      const result = await api.post<{ success: boolean }>("/whatsapp/disconnect")

      if (result.success) {
        return result.data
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
  })
}

/**
 * Хук для синхронизации контактов
 */
export function useSyncContacts() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const result = await api.post<{ synced_count: number }>("/whatsapp/sync-contacts")

      if (result.success) {
        return result.data
      }

      throw new Error(result.error.message)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] })
      queryClient.invalidateQueries({ queryKey: [WHATSAPP_KEY, "stats"] })
    },
  })
}
