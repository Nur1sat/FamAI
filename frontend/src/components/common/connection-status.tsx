"use client"

import { Wifi, WifiOff, Loader2 } from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

type ConnectionStatus = "connecting" | "connected" | "disconnected" | "error"

interface ConnectionStatusProps {
  status: ConnectionStatus
  className?: string
  showLabel?: boolean
}

const statusConfig: Record<
  ConnectionStatus,
  { icon: React.ReactNode; label: string; color: string }
> = {
  connecting: {
    icon: <Loader2 className="size-3 animate-spin" />,
    label: "Подключение...",
    color: "text-amber-500",
  },
  connected: {
    icon: <Wifi className="size-3" />,
    label: "Подключено",
    color: "text-green-500",
  },
  disconnected: {
    icon: <WifiOff className="size-3" />,
    label: "Отключено",
    color: "text-muted-foreground",
  },
  error: {
    icon: <WifiOff className="size-3" />,
    label: "Ошибка подключения",
    color: "text-destructive",
  },
}

export function ConnectionStatus({
  status,
  className,
  showLabel = false,
}: ConnectionStatusProps) {
  const config = statusConfig[status]

  const content = (
    <div className={cn("flex items-center gap-1.5", config.color, className)}>
      {config.icon}
      {showLabel && <span className="text-xs">{config.label}</span>}
    </div>
  )

  if (showLabel) {
    return content
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{content}</TooltipTrigger>
        <TooltipContent>
          <p>{config.label}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

/**
 * Badge version
 */
export function ConnectionStatusBadge({ status }: { status: ConnectionStatus }) {
  const config = statusConfig[status]

  const variants: Record<ConnectionStatus, "default" | "secondary" | "destructive" | "outline"> = {
    connecting: "secondary",
    connected: "default",
    disconnected: "outline",
    error: "destructive",
  }

  return (
    <Badge variant={variants[status]} className="gap-1.5">
      {config.icon}
      {config.label}
    </Badge>
  )
}
