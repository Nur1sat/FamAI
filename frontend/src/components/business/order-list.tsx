'use client'

import { format, parseISO } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Phone, Calendar, Package } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import type { Order, OrderStatus } from '@/types/business'

const STATUS_CONFIG: Record<OrderStatus, { label: string; className: string }> = {
  pending: {
    label: 'Ожидает',
    className: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  },
  confirmed: {
    label: 'Подтверждён',
    className: 'bg-blue-100 text-blue-700 border-blue-200',
  },
  completed: {
    label: 'Выполнен',
    className: 'bg-green-100 text-green-700 border-green-200',
  },
  cancelled: {
    label: 'Отменён',
    className: 'bg-red-100 text-red-700 border-red-200',
  },
}

interface OrderCardProps {
  order: Order
  onStatusChange?: (orderId: string, status: OrderStatus) => void
  onContactClick?: (contactId: string) => void
  className?: string
}

export function OrderCard({
  order,
  onStatusChange,
  onContactClick,
  className,
}: OrderCardProps) {
  const statusConfig = STATUS_CONFIG[order.status]

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: currency === 'KZT' ? 'KZT' : currency,
      maximumFractionDigits: 0,
    }).format(price)
  }

  return (
    <Card className={cn('', className)}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-3">
            {/* Customer Info */}
            <div className="flex items-center gap-3">
              <div>
                <h3 className="font-medium">{order.contact_name}</h3>
                <p className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Phone className="h-3 w-3" />
                  {order.contact_phone}
                </p>
              </div>
              {order.contact_id && onContactClick && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onContactClick(order.contact_id!)}
                >
                  Открыть
                </Button>
              )}
            </div>

            {/* Products */}
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Package className="h-3 w-3" />
                Услуги:
              </div>
              <ul className="space-y-1 text-sm">
                {order.products.map((p, i) => (
                  <li key={i} className="flex justify-between">
                    <span>
                      {p.product_name} x{p.quantity}
                    </span>
                    <span>{formatPrice(p.price * p.quantity, order.currency)}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Scheduled */}
            {order.scheduled_at && (
              <div className="flex items-center gap-1 text-sm">
                <Calendar className="h-3 w-3 text-muted-foreground" />
                {format(parseISO(order.scheduled_at), 'd MMM yyyy, HH:mm', {
                  locale: ru,
                })}
              </div>
            )}
          </div>

          {/* Right Side */}
          <div className="flex flex-col items-end gap-2">
            <Badge variant="outline" className="text-base font-semibold">
              {formatPrice(order.total, order.currency)}
            </Badge>

            {onStatusChange ? (
              <Select
                value={order.status}
                onValueChange={(v) => onStatusChange(order.id, v as OrderStatus)}
              >
                <SelectTrigger className="w-[130px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(STATUS_CONFIG).map(([status, config]) => (
                    <SelectItem key={status} value={status}>
                      {config.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Badge variant="outline" className={statusConfig.className}>
                {statusConfig.label}
              </Badge>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

interface OrderListProps {
  orders: Order[]
  onStatusChange?: (orderId: string, status: OrderStatus) => void
  onContactClick?: (contactId: string) => void
  className?: string
}

export function OrderList({
  orders,
  onStatusChange,
  onContactClick,
  className,
}: OrderListProps) {
  if (orders.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center text-muted-foreground">
        Нет заказов
      </div>
    )
  }

  return (
    <div className={cn('space-y-3', className)}>
      {orders.map((order) => (
        <OrderCard
          key={order.id}
          order={order}
          onStatusChange={onStatusChange}
          onContactClick={onContactClick}
        />
      ))}
    </div>
  )
}
