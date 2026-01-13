'use client'

import { Globe, Clock, Moon, Bell } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import type { UserSettings } from '@/types/settings'

const LANGUAGES = [
  { value: 'ru', label: 'Русский' },
  { value: 'en', label: 'English' },
  { value: 'kz', label: 'Қазақша' },
]

const TIMEZONES = [
  { value: 'Asia/Almaty', label: 'Алматы (UTC+6)' },
  { value: 'Asia/Astana', label: 'Астана (UTC+6)' },
  { value: 'Europe/Moscow', label: 'Москва (UTC+3)' },
  { value: 'Europe/London', label: 'Лондон (UTC+0)' },
]

const THEMES = [
  { value: 'light', label: 'Светлая' },
  { value: 'dark', label: 'Тёмная' },
  { value: 'system', label: 'Системная' },
]

interface GeneralSettingsProps {
  settings: UserSettings
  onChange: (data: Partial<UserSettings>) => void
  className?: string
}

export function GeneralSettings({
  settings,
  onChange,
  className,
}: GeneralSettingsProps) {
  return (
    <Card className={cn('', className)}>
      <CardHeader>
        <CardTitle>Основные настройки</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Language */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Globe className="h-5 w-5 text-muted-foreground" />
            <div>
              <Label>Язык</Label>
              <p className="text-sm text-muted-foreground">
                Язык интерфейса
              </p>
            </div>
          </div>
          <Select
            value={settings.language}
            onValueChange={(v) => onChange({ language: v as UserSettings['language'] })}
          >
            <SelectTrigger className="w-[150px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGES.map((lang) => (
                <SelectItem key={lang.value} value={lang.value}>
                  {lang.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Timezone */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-muted-foreground" />
            <div>
              <Label>Часовой пояс</Label>
              <p className="text-sm text-muted-foreground">
                Для корректного времени событий
              </p>
            </div>
          </div>
          <Select
            value={settings.timezone}
            onValueChange={(v) => onChange({ timezone: v })}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TIMEZONES.map((tz) => (
                <SelectItem key={tz.value} value={tz.value}>
                  {tz.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Theme */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Moon className="h-5 w-5 text-muted-foreground" />
            <div>
              <Label>Тема</Label>
              <p className="text-sm text-muted-foreground">
                Внешний вид приложения
              </p>
            </div>
          </div>
          <Select
            value={settings.theme}
            onValueChange={(v) => onChange({ theme: v as UserSettings['theme'] })}
          >
            <SelectTrigger className="w-[150px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {THEMES.map((theme) => (
                <SelectItem key={theme.value} value={theme.value}>
                  {theme.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Digest Time */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Bell className="h-5 w-5 text-muted-foreground" />
            <div>
              <Label>Время дайджеста</Label>
              <p className="text-sm text-muted-foreground">
                Когда присылать ежедневную сводку
              </p>
            </div>
          </div>
          <Input
            type="time"
            value={settings.digest_time}
            onChange={(e) => onChange({ digest_time: e.target.value })}
            className="w-[120px]"
          />
        </div>
      </CardContent>
    </Card>
  )
}
