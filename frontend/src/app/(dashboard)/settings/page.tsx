"use client"

import Link from "next/link"
import {
  User,
  Bell,
  Smartphone,
  Shield,
  Palette,
  Bot,
  ChevronRight,
  LogOut,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useAuthStore } from "@/stores/auth-store"
import { ROUTES } from "@/lib/constants"
import { useWhatsAppStatus } from "@/hooks/use-whatsapp"

interface SettingsItem {
  title: string
  description: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string
}

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const { data: whatsappStatus } = useWhatsAppStatus()

  const settingsItems: SettingsItem[] = [
    {
      title: "Профиль",
      description: "Имя, email, телефон",
      href: "/settings/profile",
      icon: User,
    },
    {
      title: "WhatsApp",
      description: "Подключение и настройки",
      href: ROUTES.SETTINGS_WHATSAPP,
      icon: Smartphone,
      badge:
        whatsappStatus?.status === "connected"
          ? "Подключено"
          : whatsappStatus?.status === "connecting"
            ? "Подключается"
            : "Не подключено",
    },
    {
      title: "Уведомления",
      description: "Push, email, звонки",
      href: "/settings/notifications",
      icon: Bell,
    },
    {
      title: "AI Ассистент",
      description: "Автоответы и стиль",
      href: "/settings/ai",
      icon: Bot,
    },
    {
      title: "Внешний вид",
      description: "Тема и язык",
      href: "/settings/appearance",
      icon: Palette,
    },
    {
      title: "Безопасность",
      description: "Пароль и 2FA",
      href: "/settings/security",
      icon: Shield,
    },
  ]

  const initials = user?.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "U"

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold">Настройки</h1>
        <p className="text-muted-foreground">
          Управляйте настройками приложения
        </p>
      </div>

      {/* Profile Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <Avatar className="size-16">
              <AvatarFallback className="bg-gradient-to-br from-indigo-400 to-violet-500 text-xl text-white">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-xl font-semibold">{user?.name}</h2>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/settings/profile">Редактировать</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Settings List */}
      <Card>
        <CardContent className="p-0">
          {settingsItems.map((item, index) => (
            <div key={item.href}>
              {index > 0 && <Separator />}
              <Link
                href={item.href}
                className="flex items-center gap-4 p-4 transition-colors hover:bg-muted/50"
              >
                <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                  <item.icon className="size-5 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{item.title}</span>
                    {item.badge && (
                      <Badge variant="secondary" className="text-xs">
                        {item.badge}
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
                <ChevronRight className="size-5 text-muted-foreground" />
              </Link>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Logout */}
      <Button variant="outline" className="w-full text-destructive hover:text-destructive" onClick={logout}>
        <LogOut className="mr-2 size-4" />
        Выйти из аккаунта
      </Button>
    </div>
  )
}
