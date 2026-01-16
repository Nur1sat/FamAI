"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  RefreshCw,
  Smartphone,
  MessageSquare,
  Users,
  Loader2,
  Power,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { QRCodeDisplay } from "@/components/whatsapp/qr-code-display"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { ROUTES } from "@/lib/constants"
import type { WhatsAppInstance, WhatsAppStats } from "@/types"

export default function WhatsAppSettingsPage() {
  const [showQR, setShowQR] = useState(false)
  const [showDisconnectDialog, setShowDisconnectDialog] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [qrCode, setQrCode] = useState<string | null>(null)
  const [qrExpiresAt, setQrExpiresAt] = useState<string | null>(null)
  const [isLoadingQR, setIsLoadingQR] = useState(false)

  // TODO: Use real API
  // const { data: instance, isLoading } = useWhatsAppStatus()
  // const { data: stats } = useWhatsAppStats()
  // const connectWhatsApp = useConnectWhatsApp()
  // const disconnectWhatsApp = useDisconnectWhatsApp()
  // const syncContacts = useSyncContacts()

  // Mock: по умолчанию не подключено (для демонстрации)
  // В реальном приложении будет использоваться useWhatsAppStatus()
  const instance: WhatsAppInstance | null = null
  const stats: WhatsAppStats | null = null
  const isConnected = false // instance?.status === "connected"

  // Автоматическая проверка статуса подключения после сканирования QR
  useEffect(() => {
    if (showQR && qrCode) {
      // TODO: Polling статуса подключения
      // const interval = setInterval(async () => {
      //   const status = await useWhatsAppStatus()
      //   if (status.data?.status === 'connected') {
      //     setShowQR(false)
      //     setQrCode(null)
      //     clearInterval(interval)
      //   }
      // }, 3000)
      // return () => clearInterval(interval)
    }
  }, [showQR, qrCode])

  const handleConnect = async () => {
    setIsLoadingQR(true)
    setShowQR(true)
    
    try {
      // TODO: Раскомментировать когда backend готов
      // const response = await connectWhatsApp.mutateAsync()
      // setQrCode(response.qr_code) // base64 изображение от Evolution API
      // setQrExpiresAt(response.expires_at)
      
      // ⚠️ MOCK: Это НЕ реальный QR-код, только для демонстрации UI
      // Реальный QR-код будет получен от backend, который интегрирован с Evolution API
      await new Promise((resolve) => setTimeout(resolve, 1000))
      setQrCode("https://wa.me/qr/EXAMPLE123")
      setQrExpiresAt(new Date(Date.now() + 60 * 1000).toISOString()) // 60 секунд
    } catch (error) {
      toast.error("Не удалось получить QR-код")
      setShowQR(false)
    } finally {
      setIsLoadingQR(false)
    }
  }

  const handleRefreshQR = async () => {
    setIsLoadingQR(true)
    try {
      // TODO: Раскомментировать когда backend готов
      // const response = await connectWhatsApp.mutateAsync()
      // setQrCode(response.qr_code)
      // setQrExpiresAt(response.expires_at)
      
      // ⚠️ MOCK: Обновление демо QR-кода
      await new Promise((resolve) => setTimeout(resolve, 1000))
      setQrCode("https://wa.me/qr/EXAMPLE123")
      setQrExpiresAt(new Date(Date.now() + 60 * 1000).toISOString())
    } catch (error) {
      toast.error("Не удалось обновить QR-код")
    } finally {
      setIsLoadingQR(false)
    }
  }

  const handleDisconnect = async () => {
    // await disconnectWhatsApp.mutateAsync()
    toast.success("WhatsApp отключён")
    setShowDisconnectDialog(false)
  }

  const handleSync = async () => {
    setIsSyncing(true)
    // await syncContacts.mutateAsync()
    await new Promise((r) => setTimeout(r, 2000))
    toast.success("Контакты синхронизированы")
    setIsSyncing(false)
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={ROUTES.SETTINGS}>
            <ArrowLeft className="size-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">WhatsApp</h1>
          <p className="text-muted-foreground">
            Подключение и настройки WhatsApp
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Connection Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Smartphone className="size-5" />
              Подключение
            </CardTitle>
            <CardDescription>
              Статус подключения WhatsApp к FamAI
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isConnected && instance ? (
              <div className="space-y-4">
                {/* Connected State */}
                <div className="flex items-center gap-4 rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-900 dark:bg-green-950/50">
                  <Avatar className="size-12">
                    <AvatarImage src={(instance as WhatsAppInstance).profile_picture} />
                    <AvatarFallback className="bg-green-500 text-white">
                      <CheckCircle className="size-6" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{(instance as WhatsAppInstance).name || "WhatsApp"}</span>
                      <Badge variant="default" className="bg-green-500">
                        Подключено
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {(instance as WhatsAppInstance).phone_number}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground">
                  Подключено{" "}
                  {(instance as WhatsAppInstance).connected_at &&
                    new Date((instance as WhatsAppInstance).connected_at!).toLocaleDateString("ru-RU", {
                      day: "numeric",
                      month: "long",
                    })}
                </p>

                <Button
                  variant="destructive"
                  onClick={() => setShowDisconnectDialog(true)}
                >
                  <Power className="mr-2 size-4" />
                  Отключить
                </Button>
              </div>
            ) : showQR ? (
              <div className="space-y-4">
                <QRCodeDisplay
                  qrData={qrCode || undefined}
                  expiresAt={qrExpiresAt || undefined}
                  isLoading={isLoadingQR}
                  onRefresh={handleRefreshQR}
                />
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={() => {
                    setShowQR(false)
                    setQrCode(null)
                    setQrExpiresAt(null)
                  }}>
                    Отмена
                  </Button>
                  <Button variant="outline" onClick={handleRefreshQR} disabled={isLoadingQR}>
                    <RefreshCw className={`mr-2 size-4 ${isLoadingQR ? 'animate-spin' : ''}`} />
                    Обновить
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Disconnected State */}
                <div className="flex items-center gap-4 rounded-lg border border-dashed p-4">
                  <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                    <XCircle className="size-6 text-muted-foreground" />
                  </div>
                  <div className="flex-1">
                    <span className="font-medium">WhatsApp не подключён</span>
                    <p className="text-sm text-muted-foreground">
                      Отсканируйте QR-код для подключения
                    </p>
                  </div>
                </div>

                <Button onClick={handleConnect}>
                  <Smartphone className="mr-2 size-4" />
                  Подключить WhatsApp
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Statistics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="size-5" />
              Статистика
            </CardTitle>
            <CardDescription>
              Активность за сегодня
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isConnected ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <StatCard
                    label="Отправлено сегодня"
                    value={stats?.messages_sent_today || 0}
                    icon={MessageSquare}
                  />
                  <StatCard
                    label="Получено сегодня"
                    value={stats?.messages_received_today || 0}
                    icon={MessageSquare}
                  />
                  <StatCard
                    label="Контактов синхр."
                    value={stats?.total_contacts_synced || 0}
                    icon={Users}
                  />
                  <div className="flex flex-col justify-center rounded-lg border p-4">
                    <span className="text-xs text-muted-foreground">Последняя синхр.</span>
                    <span className="font-medium">
                      {stats?.last_sync_at
                        ? new Date(stats.last_sync_at).toLocaleString("ru-RU", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "—"}
                    </span>
                  </div>
                </div>

                <Separator className="my-4" />

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={handleSync}
                  disabled={!isConnected || isSyncing}
                >
                  {isSyncing ? (
                    <Loader2 className="mr-2 size-4 animate-spin" />
                  ) : (
                    <RefreshCw className="mr-2 size-4" />
                  )}
                  Синхронизировать контакты
                </Button>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <MessageSquare className="mb-4 size-12 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Статистика будет доступна после подключения WhatsApp
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Info */}
      <Card>
        <CardHeader>
          <CardTitle>Как это работает</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <p>
            FamAI использует официальный API WhatsApp Business для безопасной интеграции.
            Ваши сообщения передаются напрямую в WhatsApp и обратно.
          </p>
          <ul className="list-disc space-y-2 pl-4">
            <li>Все сообщения сквозное шифрование E2E</li>
            <li>FamAI не хранит ваши сообщения на своих серверах</li>
            <li>AI анализирует сообщения локально для генерации ответов</li>
            <li>Вы можете отключить WhatsApp в любой момент</li>
          </ul>
        </CardContent>
      </Card>

      {/* Disconnect Confirmation */}
      <ConfirmDialog
        open={showDisconnectDialog}
        onOpenChange={setShowDisconnectDialog}
        title="Отключить WhatsApp?"
        description="Вы больше не сможете отправлять и получать сообщения через FamAI. Историю чатов можно будет восстановить при повторном подключении."
        confirmText="Отключить"
        variant="destructive"
        onConfirm={handleDisconnect}
      />
    </div>
  )
}

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string
  value: number
  icon: React.ComponentType<{ className?: string }>
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border p-4">
      <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
        <Icon className="size-5 text-primary" />
      </div>
      <div>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  )
}
