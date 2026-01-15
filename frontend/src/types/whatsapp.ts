/**
 * Статус WhatsApp подключения
 */
export type WhatsAppStatus = "disconnected" | "connecting" | "qr_pending" | "connected"

/**
 * Информация о WhatsApp инстансе
 */
export interface WhatsAppInstance {
  id: string
  status: WhatsAppStatus
  phone_number?: string
  name?: string
  profile_picture?: string
  connected_at?: string
}

/**
 * QR код для подключения
 */
export interface WhatsAppQR {
  qr_code: string
  expires_at: string
}

/**
 * Статистика WhatsApp
 */
export interface WhatsAppStats {
  messages_sent_today: number
  messages_received_today: number
  total_contacts_synced: number
  last_sync_at?: string
}
