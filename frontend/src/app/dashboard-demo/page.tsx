'use client'

import { useRouter } from 'next/navigation'
import {
  StatsCards,
  ActivityFeed,
  UpcomingEventsWidget,
  BirthdaysWidget,
  ColdContactsWidget,
} from '@/components/dashboard'
import type {
  DashboardStats,
  ActivityItem,
  UpcomingEventsData,
  UpcomingBirthday,
  ColdContact,
} from '@/types'

// Demo data для тестирования компонентов изолированно
// TODO: Заменить на реальные данные из API когда будет готов backend

const DEMO_STATS: DashboardStats = {
  total_contacts: 150,
  unread_messages: 23,
  cold_contacts: 5,
  upcoming_events: 3,
}

const DEMO_ACTIVITIES: ActivityItem[] = [
  {
    id: '1',
    type: 'message',
    title: 'Александр отправил сообщение',
    description: 'Привет! Как дела? Что делаешь на выходных?',
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
  },
  {
    id: '2',
    type: 'task',
    title: 'Задача выполнена',
    description: 'Арман завершил "Подготовить отчёт по продажам"',
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: '3',
    type: 'contact',
    title: 'Новый контакт добавлен',
    description: 'Мария Иванова импортирована из WhatsApp',
    timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
  },
  {
    id: '4',
    type: 'event',
    title: 'Напоминание о встрече',
    description: 'Встреча с командой через 2 часа',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
  {
    id: '5',
    type: 'message',
    title: 'Новое сообщение',
    description: 'Не забудь завтра позвонить бабушке',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
]

const DEMO_EVENTS: UpcomingEventsData = {
  today: [
    {
      id: '1',
      type: 'meeting',
      title: 'Созвон с командой',
      date: new Date().toISOString(),
      time: '15:00',
    },
    {
      id: '2',
      type: 'reminder',
      title: 'Позвонить врачу',
      date: new Date().toISOString(),
      time: '18:00',
    },
  ],
  tomorrow: [
    {
      id: '3',
      type: 'meeting',
      title: 'Встреча с клиентом',
      date: new Date(Date.now() + 86400000).toISOString(),
      time: '10:00',
      contact: {
        id: 'c1',
        name: 'Алексей',
        avatar_url: undefined,
      },
    },
  ],
  this_week: [
    {
      id: '4',
      type: 'birthday',
      title: 'День рождения Саши',
      date: new Date(Date.now() + 86400000 * 3).toISOString(),
      contact: {
        id: 'c2',
        name: 'Александр',
        avatar_url: undefined,
      },
    },
  ],
}

const DEMO_BIRTHDAYS: UpcomingBirthday[] = [
  {
    contact_id: '1',
    name: 'Александр Петров',
    avatar_url: undefined,
    birthday: new Date().toISOString(),
    days_until: 0,
    age_will_be: 31,
  },
  {
    contact_id: '2',
    name: 'Мария Иванова',
    avatar_url: undefined,
    birthday: new Date(Date.now() + 86400000).toISOString(),
    days_until: 1,
    age_will_be: 28,
  },
  {
    contact_id: '3',
    name: 'Дмитрий Сидоров',
    avatar_url: undefined,
    birthday: new Date(Date.now() + 86400000 * 5).toISOString(),
    days_until: 5,
    age_will_be: 35,
  },
  {
    contact_id: '4',
    name: 'Елена Козлова',
    avatar_url: undefined,
    birthday: new Date(Date.now() + 86400000 * 12).toISOString(),
    days_until: 12,
    age_will_be: 29,
  },
]

const DEMO_COLD_CONTACTS: ColdContact[] = [
  {
    id: '1',
    name: 'Андрей Волков',
    avatar_url: undefined,
    warmth: {
      status: 'red',
      days_inactive: 45,
      last_interaction: new Date(Date.now() - 86400000 * 45).toISOString(),
    },
    suggestion: 'Спроси как прошёл его отпуск в Турции',
  },
  {
    id: '2',
    name: 'Ольга Смирнова',
    avatar_url: undefined,
    warmth: {
      status: 'red',
      days_inactive: 38,
      last_interaction: new Date(Date.now() - 86400000 * 38).toISOString(),
    },
    suggestion: 'Поздравь с повышением на работе',
  },
  {
    id: '3',
    name: 'Сергей Николаев',
    avatar_url: undefined,
    warmth: {
      status: 'yellow',
      days_inactive: 21,
      last_interaction: new Date(Date.now() - 86400000 * 21).toISOString(),
    },
  },
  {
    id: '4',
    name: 'Анна Белова',
    avatar_url: undefined,
    warmth: {
      status: 'yellow',
      days_inactive: 18,
      last_interaction: new Date(Date.now() - 86400000 * 18).toISOString(),
    },
    suggestion: 'Узнай как дела у её дочки в школе',
  },
]

export default function DashboardDemoPage() {
  const router = useRouter()

  const handleNavigate = (path: string) => {
    console.log('Navigate to:', path)
    // router.push(path) // Раскомментировать когда будут готовы страницы
  }

  const handleActivityClick = (activity: ActivityItem) => {
    console.log('Activity clicked:', activity)
  }

  const handleEventClick = (event: { id: string }) => {
    console.log('Event clicked:', event)
  }

  const handleBirthdayClick = (birthday: UpcomingBirthday) => {
    console.log('Birthday clicked:', birthday)
  }

  const handleSendGreeting = (contactId: string) => {
    console.log('Send greeting to:', contactId)
  }

  const handleSuggestGift = (contactId: string) => {
    console.log('Suggest gift for:', contactId)
  }

  const handleContactClick = (contact: ColdContact) => {
    console.log('Contact clicked:', contact)
  }

  const handleMessageClick = (contactId: string, suggestion?: string) => {
    console.log('Message contact:', contactId, 'Suggestion:', suggestion)
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="space-y-1">
          <h1 className="text-2xl font-bold md:text-3xl">Dashboard Demo</h1>
          <p className="text-muted-foreground">
            Изолированное тестирование виджетов (Sprint 1 - Frontend 2)
          </p>
        </div>

        {/* Stats Cards */}
        <StatsCards stats={DEMO_STATS} onNavigate={handleNavigate} />

        {/* Main Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Left Column */}
          <div className="space-y-6">
            <ActivityFeed
              activities={DEMO_ACTIVITIES}
              onActivityClick={handleActivityClick}
              maxHeight={350}
            />
            <ColdContactsWidget
              contacts={DEMO_COLD_CONTACTS}
              onContactClick={handleContactClick}
              onMessageClick={handleMessageClick}
              onViewAll={() => handleNavigate('/contacts?warmth=red')}
            />
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <UpcomingEventsWidget
              data={DEMO_EVENTS}
              onEventClick={handleEventClick}
              onViewAll={() => handleNavigate('/calendar')}
            />
            <BirthdaysWidget
              birthdays={DEMO_BIRTHDAYS}
              onBirthdayClick={handleBirthdayClick}
              onSendGreeting={handleSendGreeting}
              onSuggestGift={handleSuggestGift}
              onViewAll={() => handleNavigate('/events/birthdays')}
            />
          </div>
        </div>

        {/* Footer note */}
        <div className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
          <p>
            🔧 <strong>Demo Mode:</strong> Данные статичные. После интеграции с API
            данные будут загружаться динамически.
          </p>
        </div>
      </div>
    </div>
  )
}
