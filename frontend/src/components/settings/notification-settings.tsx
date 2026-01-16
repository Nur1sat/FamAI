'use client'

import { Bell, Mail, MessageSquare, Newspaper } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import type { AppNotificationSettings as NotificationSettingsType } from '@/types/settings'

interface NotificationSettingsProps {
  settings: NotificationSettingsType
  onChange: (data: Partial<NotificationSettingsType>) => void
  className?: string
}

export function NotificationSettings({
  settings,
  onChange,
  className,
}: NotificationSettingsProps) {
  const notifications = [
    {
      key: 'push_enabled' as const,
      label: 'Push-уведомления',
      description: 'Уведомления в браузере и на телефоне',
      icon: Bell,
    },
    {
      key: 'email_enabled' as const,
      label: 'Email-уведомления',
      description: 'Важные уведомления на почту',
      icon: Mail,
    },
    {
      key: 'sms_enabled' as const,
      label: 'SMS-уведомления',
      description: 'SMS для срочных событий',
      icon: MessageSquare,
    },
    {
      key: 'digest_enabled' as const,
      label: 'Ежедневная сводка',
      description: 'Утренний дайджест с важными событиями',
      icon: Newspaper,
    },
  ]

  return (
    <Card className={cn('', className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Уведомления
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {notifications.map((item) => (
          <div
            key={item.key}
            className="flex items-center justify-between rounded-lg border p-3"
          >
            <div className="flex items-center gap-3">
              <item.icon className="h-5 w-5 text-muted-foreground" />
              <div>
                <Label className="cursor-pointer">{item.label}</Label>
                <p className="text-sm text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </div>
            <Switch
              checked={settings[item.key]}
              onCheckedChange={(checked) => onChange({ [item.key]: checked })}
            />
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
