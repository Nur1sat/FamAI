"use client"

import { useRouter } from "next/navigation"
import { useAuthStore } from "@/stores/auth-store"
import { StatsCards, ActivityFeed, UpcomingEventsWidget, BirthdaysWidget, ColdContactsWidget } from "@/components/dashboard"
import { useDashboardStats, useDashboardActivities, useColdContacts } from "@/hooks/use-dashboard"
import { useUpcomingEvents, useBirthdays } from "@/hooks/use-events"
import { useWhatsAppStatus } from "@/hooks/use-whatsapp"
import { LoadingSpinner } from "@/components/common"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function DashboardPage() {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  
  const { stats, isLoading: statsLoading } = useDashboardStats()
  const { activities, isLoading: activitiesLoading } = useDashboardActivities()
  const { contacts: coldContacts, isLoading: coldContactsLoading } = useColdContacts()
  const { data: upcomingEvents, isLoading: eventsLoading } = useUpcomingEvents()
  const { data: birthdays, isLoading: birthdaysLoading } = useBirthdays()
  const { data: whatsapp } = useWhatsAppStatus()

  const isLoading = statsLoading || activitiesLoading || coldContactsLoading || eventsLoading || birthdaysLoading

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6 p-4 md:p-6">
        <LoadingSpinner size="lg" className="mx-auto mt-8" />
      </div>
    )
  }

  const showConnectWhatsApp = whatsapp?.status !== "connected"

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">
          Привет, {user?.name?.split(" ")[0] || "Пользователь"}! 👋
        </h1>
        <p className="mt-1 text-muted-foreground">
          Вот что происходит сегодня в вашем мире
        </p>
      </div>

      {showConnectWhatsApp && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Подключите WhatsApp</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              Чтобы видеть реальные сообщения и контакты, подключите WhatsApp через QR.
            </p>
            <Button asChild>
              <Link href="/settings/whatsapp">Подключить</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Stats Cards */}
      <StatsCards 
        stats={stats} 
        onNavigate={(path) => router.push(path)}
      />

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - Activity Feed */}
        <div className="lg:col-span-1">
          <ActivityFeed
            activities={activities}
            onActivityClick={(activity) => {
              if (activity.link) {
                router.push(activity.link)
              }
            }}
            maxHeight={600}
          />
        </div>

        {/* Right Column - Events & Contacts */}
        <div className="lg:col-span-2 space-y-6">
          {/* Upcoming Events */}
          {upcomingEvents && (
            <UpcomingEventsWidget
              data={upcomingEvents}
              onEventClick={(event) => {
                router.push(`/calendar?event=${event.id}`)
              }}
              onViewAll={() => router.push('/calendar')}
            />
          )}

          {/* Birthdays */}
          {birthdays && birthdays.length > 0 && (
            <BirthdaysWidget
              birthdays={birthdays}
              onBirthdayClick={(birthday) => {
                router.push(`/contacts/${birthday.contact_id}`)
              }}
              onSendGreeting={(contactId) => {
                router.push(`/chats?contact=${contactId}`)
              }}
              onSuggestGift={(contactId) => {
                router.push(`/contacts/${contactId}?tab=gifts`)
              }}
            />
          )}

          {/* Cold Contacts */}
          {coldContacts && coldContacts.length > 0 && (
            <ColdContactsWidget
              contacts={coldContacts}
              onContactClick={(contact) => {
                router.push(`/contacts/${contact.id}`)
              }}
              onMessageClick={(contactId, suggestion) => {
                router.push(`/chats?contact=${contactId}&suggestion=${encodeURIComponent(suggestion || '')}`)
              }}
            />
          )}
        </div>
      </div>
    </div>
  )
}
