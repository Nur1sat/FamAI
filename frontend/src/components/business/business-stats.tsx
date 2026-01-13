'use client'

import { Package, ShoppingCart, CheckCircle, DollarSign } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { BusinessStats as BusinessStatsType } from '@/types/business'

interface BusinessStatsProps {
  stats: BusinessStatsType
  className?: string
}

export function BusinessStats({ stats, className }: BusinessStatsProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'KZT',
      maximumFractionDigits: 0,
    }).format(price)
  }

  const items = [
    {
      label: 'Услуги',
      value: `${stats.active_products}/${stats.total_products}`,
      icon: Package,
      color: 'text-blue-500',
      bgColor: 'bg-blue-50',
    },
    {
      label: 'Заказов',
      value: stats.total_orders.toString(),
      icon: ShoppingCart,
      color: 'text-purple-500',
      bgColor: 'bg-purple-50',
    },
    {
      label: 'Выполнено',
      value: stats.completed_orders.toString(),
      icon: CheckCircle,
      color: 'text-green-500',
      bgColor: 'bg-green-50',
    },
    {
      label: 'Выручка',
      value: formatPrice(stats.total_revenue),
      icon: DollarSign,
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-50',
    },
  ]

  return (
    <div className={cn('grid grid-cols-2 gap-4 md:grid-cols-4', className)}>
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-lg',
                  item.bgColor
                )}
              >
                <item.icon className={cn('h-5 w-5', item.color)} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{item.label}</p>
                <p className="text-lg font-semibold">{item.value}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
