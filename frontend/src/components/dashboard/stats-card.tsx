'use client'

import { type LucideIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface StatsCardProps {
  title: string
  value: number | string
  icon: LucideIcon
  description?: string
  trend?: {
    value: number
    isPositive: boolean
  }
  href?: string
  onClick?: () => void
  className?: string
  iconColor?: string
}

export function StatsCard({
  title,
  value,
  icon: Icon,
  description,
  trend,
  href,
  onClick,
  className,
  iconColor = 'text-primary',
}: StatsCardProps) {
  const CardWrapper = href ? 'a' : onClick ? 'button' : 'div'
  const isInteractive = href || onClick

  return (
    <Card
      className={cn(
        'transition-all duration-200',
        isInteractive && 'cursor-pointer hover:shadow-md hover:scale-[1.02]',
        className
      )}
    >
      <CardWrapper
        href={href}
        onClick={onClick}
        className="block w-full text-left"
      >
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">
                {title}
              </p>
              <p className="text-2xl font-bold">{value}</p>
              {description && (
                <p className="text-xs text-muted-foreground">{description}</p>
              )}
              {trend && (
                <p
                  className={cn(
                    'text-xs font-medium',
                    trend.isPositive ? 'text-green-500' : 'text-red-500'
                  )}
                >
                  {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
                </p>
              )}
            </div>
            <div
              className={cn(
                'flex h-12 w-12 items-center justify-center rounded-full bg-primary/10',
                iconColor
              )}
            >
              <Icon className="h-6 w-6" />
            </div>
          </div>
        </CardContent>
      </CardWrapper>
    </Card>
  )
}
