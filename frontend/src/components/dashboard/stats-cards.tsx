'use client'

import { Users, MessageCircle, Thermometer, Calendar } from 'lucide-react'
import { StatsCard } from './stats-card'
import type { DashboardStats } from '@/types'

interface StatsCardsProps {
  stats: DashboardStats
  onNavigate?: (path: string) => void
}

export function StatsCards({ stats, onNavigate }: StatsCardsProps) {
  const handleNavigate = (path: string) => {
    if (onNavigate) {
      onNavigate(path)
    }
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatsCard
        title="Контакты"
        value={stats.total_contacts}
        icon={Users}
        description="Всего в базе"
        iconColor="text-blue-500"
        onClick={() => handleNavigate('/contacts')}
      />
      <StatsCard
        title="Непрочитанные"
        value={stats.unread_messages}
        icon={MessageCircle}
        description="Новых сообщений"
        iconColor="text-green-500"
        onClick={() => handleNavigate('/chats')}
      />
      <StatsCard
        title="Остывают"
        value={stats.cold_contacts}
        icon={Thermometer}
        description="Нужно написать"
        iconColor="text-red-500"
        onClick={() => handleNavigate('/contacts?warmth=red')}
      />
      <StatsCard
        title="События"
        value={stats.upcoming_events}
        icon={Calendar}
        description="На этой неделе"
        iconColor="text-purple-500"
        onClick={() => handleNavigate('/calendar')}
      />
    </div>
  )
}
