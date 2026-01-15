"use client"

import { cn } from "@/lib/utils"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { WarmthStatus } from "@/types"

interface WarmthIndicatorProps {
  status: WarmthStatus
  daysInactive?: number
  score?: number
  size?: "sm" | "md" | "lg"
  showTooltip?: boolean
  className?: string
}

const statusColors: Record<WarmthStatus, string> = {
  green: "bg-green-500",
  yellow: "bg-amber-500",
  red: "bg-red-500",
}

const statusLabels: Record<WarmthStatus, string> = {
  green: "Активный контакт",
  yellow: "Требует внимания",
  red: "Давно не общались",
}

const sizeClasses = {
  sm: "size-2",
  md: "size-3",
  lg: "size-4",
}

export function WarmthIndicator({
  status,
  daysInactive,
  score,
  size = "md",
  showTooltip = true,
  className,
}: WarmthIndicatorProps) {
  const indicator = (
    <span
      className={cn(
        "inline-block shrink-0 rounded-full",
        statusColors[status],
        sizeClasses[size],
        className
      )}
    />
  )

  if (!showTooltip) {
    return indicator
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{indicator}</TooltipTrigger>
        <TooltipContent>
          <div className="space-y-1 text-xs">
            <p className="font-medium">{statusLabels[status]}</p>
            {daysInactive !== undefined && (
              <p className="text-muted-foreground">
                {daysInactive === 0
                  ? "Общались сегодня"
                  : `${daysInactive} дн. без общения`}
              </p>
            )}
            {score !== undefined && (
              <p className="text-muted-foreground">Счёт: {score}</p>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

/**
 * Текстовый бейдж теплоты
 */
export function WarmthBadge({
  status,
  className,
}: {
  status: WarmthStatus
  className?: string
}) {
  const badgeColors: Record<WarmthStatus, string> = {
    green: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    yellow: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    red: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium",
        badgeColors[status],
        className
      )}
    >
      <WarmthIndicator status={status} size="sm" showTooltip={false} />
      {statusLabels[status]}
    </span>
  )
}
