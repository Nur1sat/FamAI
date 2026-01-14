"use client"

import Link from "next/link"
import { Users, MessageSquare, Calendar, CheckSquare, TrendingUp, Clock, AlertTriangle } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useAuthStore } from "@/stores/auth-store"
import { ROUTES } from "@/lib/constants"

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user)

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

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Контакты"
          value="128"
          description="+12 за месяц"
          icon={Users}
          trend="+9.4%"
          trendUp
          href={ROUTES.CONTACTS}
        />
        <StatsCard
          title="Непрочитанные"
          value="5"
          description="сообщений"
          icon={MessageSquare}
          href={ROUTES.CHATS}
        />
        <StatsCard
          title="События"
          value="3"
          description="на этой неделе"
          icon={Calendar}
          href={ROUTES.CALENDAR}
        />
        <StatsCard
          title="Задачи"
          value="8"
          description="2 срочных"
          icon={CheckSquare}
          href={ROUTES.TASKS}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Cold Contacts */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg">Требуют внимания</CardTitle>
              <CardDescription>Контакты, с которыми давно не общались</CardDescription>
            </div>
            <AlertTriangle className="size-5 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {coldContacts.map((contact) => (
                <div
                  key={contact.name}
                  className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/50"
                >
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback className="bg-gradient-to-br from-amber-400 to-orange-500 text-white">
                        {contact.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{contact.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {contact.daysAgo} дней без общения
                      </p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    Написать
                  </Button>
                </div>
              ))}
            </div>
            <Button variant="ghost" className="mt-4 w-full" asChild>
              <Link href={ROUTES.CONTACTS}>Показать всех</Link>
            </Button>
          </CardContent>
        </Card>

        {/* Upcoming Events */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg">Ближайшие события</CardTitle>
              <CardDescription>Не забудьте о важных датах</CardDescription>
            </div>
            <Clock className="size-5 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingEvents.map((event) => (
                <div
                  key={event.title}
                  className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/50"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex size-10 items-center justify-center rounded-lg ${event.color}`}
                    >
                      <event.icon className="size-5 text-white" />
                    </div>
                    <div>
                      <p className="font-medium">{event.title}</p>
                      <p className="text-xs text-muted-foreground">{event.date}</p>
                    </div>
                  </div>
                  <Badge variant={event.urgent ? "destructive" : "secondary"}>
                    {event.badge}
                  </Badge>
                </div>
              ))}
            </div>
            <Button variant="ghost" className="mt-4 w-full" asChild>
              <Link href={ROUTES.CALENDAR}>Открыть календарь</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent Chats */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Последние чаты</CardTitle>
          <CardDescription>Продолжите общение</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {recentChats.map((chat) => (
              <Link
                key={chat.name}
                href={`${ROUTES.CHATS}/${chat.id}`}
                className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"
              >
                <Avatar>
                  <AvatarFallback className="bg-gradient-to-br from-indigo-400 to-violet-500 text-white">
                    {chat.initials}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{chat.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{chat.lastMessage}</p>
                </div>
                {chat.unread > 0 && (
                  <Badge variant="default" className="shrink-0">
                    {chat.unread}
                  </Badge>
                )}
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

interface StatsCardProps {
  title: string
  value: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  trend?: string
  trendUp?: boolean
  href: string
}

function StatsCard({ title, value, description, icon: Icon, trend, trendUp, href }: StatsCardProps) {
  return (
    <Card className="transition-shadow hover:shadow-md">
      <Link href={href}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
              <Icon className="size-5 text-primary" />
            </div>
            {trend && (
              <div
                className={`flex items-center gap-1 text-xs font-medium ${
                  trendUp ? "text-green-600" : "text-red-600"
                }`}
              >
                <TrendingUp className={`size-3 ${!trendUp && "rotate-180"}`} />
                {trend}
              </div>
            )}
          </div>
          <div className="mt-4">
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs text-muted-foreground">{description}</p>
          </div>
        </CardContent>
      </Link>
    </Card>
  )
}

// Sample data
const coldContacts = [
  { name: "Александр Петров", initials: "АП", daysAgo: 45 },
  { name: "Мария Иванова", initials: "МИ", daysAgo: 32 },
  { name: "Дмитрий Козлов", initials: "ДК", daysAgo: 28 },
]

const upcomingEvents = [
  {
    title: "День рождения Саши",
    date: "Через 3 дня",
    icon: Calendar,
    color: "bg-pink-500",
    badge: "Подарок?",
    urgent: false,
  },
  {
    title: "Встреча с клиентом",
    date: "Завтра, 14:00",
    icon: Users,
    color: "bg-blue-500",
    badge: "Завтра",
    urgent: true,
  },
  {
    title: "Дедлайн проекта",
    date: "18 января",
    icon: CheckSquare,
    color: "bg-orange-500",
    badge: "5 дней",
    urgent: false,
  },
]

const recentChats = [
  { id: "1", name: "Мама", initials: "М", lastMessage: "Как дела, сынок?", unread: 2 },
  { id: "2", name: "Арман", initials: "А", lastMessage: "Отчёт готов", unread: 0 },
  { id: "3", name: "Алия", initials: "А", lastMessage: "Спасибо за помощь!", unread: 1 },
  { id: "4", name: "Данияр", initials: "Д", lastMessage: "Увидимся в субботу", unread: 0 },
]
