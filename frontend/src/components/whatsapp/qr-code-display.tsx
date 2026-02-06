"use client"

import { useEffect, useState } from "react"
import { RefreshCw, Smartphone } from "lucide-react"
import QRCode from "qrcode"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

interface QRCodeDisplayProps {
  qrData?: string
  expiresAt?: string
  isLoading?: boolean
  onRefresh?: () => void
  className?: string
}

export function QRCodeDisplay({
  qrData,
  expiresAt,
  isLoading = false,
  onRefresh,
  className,
}: QRCodeDisplayProps) {
  const [qrImage, setQrImage] = useState<string | null>(null)
  const [timeLeft, setTimeLeft] = useState<number>(0)

  // Generate QR code image
  useEffect(() => {
    if (qrData) {
      // Если qrData уже base64 изображение (от Evolution API)
      if (qrData.startsWith("data:image/")) {
        setQrImage(qrData)
        return
      }

      // Если это похоже на base64 PNG (часто начинается с iVBOR...), тоже показываем как картинку.
      // Evolution API может вернуть либо data URL, либо чистый base64.
      const maybeBase64 =
        qrData.length > 200 &&
        !qrData.includes("://") &&
        (/^[A-Za-z0-9+/=\n\r]+$/.test(qrData) || qrData.startsWith("iVBOR"))
      if (maybeBase64) {
        setQrImage(`data:image/png;base64,${qrData.replace(/\s+/g, "")}`)
        return
      }
      
      // Иначе генерируем QR-код из строки (для мок-данных)
      QRCode.toDataURL(qrData, {
        width: 256,
        margin: 2,
        color: {
          dark: "#000000",
          light: "#ffffff",
        },
      }).then(setQrImage)
    }
  }, [qrData])

  // Countdown timer
  useEffect(() => {
    if (!expiresAt) return

    const updateTimer = () => {
      const now = Date.now()
      const expires = new Date(expiresAt).getTime()
      const diff = Math.max(0, Math.floor((expires - now) / 1000))
      setTimeLeft(diff)
    }

    updateTimer()
    const interval = setInterval(updateTimer, 1000)

    return () => clearInterval(interval)
  }, [expiresAt])

  if (isLoading) {
    return (
      <div className={cn("flex flex-col items-center gap-4", className)}>
        <Skeleton className="size-64 rounded-lg" />
        <Skeleton className="h-4 w-48" />
      </div>
    )
  }

  if (!qrData || !qrImage) {
    return (
      <div className={cn("flex flex-col items-center gap-4", className)}>
        <div className="flex size-64 items-center justify-center rounded-lg border-2 border-dashed">
          <Smartphone className="size-16 text-muted-foreground" />
        </div>
        <p className="text-sm text-muted-foreground">
          QR-код не загружен
        </p>
        {onRefresh && (
          <Button variant="outline" onClick={onRefresh}>
            <RefreshCw className="mr-2 size-4" />
            Получить QR-код
          </Button>
        )}
      </div>
    )
  }

  const isExpired = timeLeft <= 0

  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      <div className="relative">
        <img
          src={qrImage}
          alt="WhatsApp QR Code"
          className={cn(
            "size-64 rounded-lg border",
            isExpired && "opacity-30"
          )}
        />
        {isExpired && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Button onClick={onRefresh}>
              <RefreshCw className="mr-2 size-4" />
              Обновить
            </Button>
          </div>
        )}
      </div>

      {!isExpired && (
        <p className="text-sm text-muted-foreground">
          QR-код истечёт через{" "}
          <span className="font-medium tabular-nums">
            {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}
          </span>
        </p>
      )}

      <div className="max-w-xs space-y-2 text-center text-sm text-muted-foreground">
        <p>1. Откройте WhatsApp на телефоне</p>
        <p>2. Перейдите в Настройки → Связанные устройства</p>
        <p>3. Нажмите "Привязать устройство" и отсканируйте код</p>
      </div>
    </div>
  )
}
