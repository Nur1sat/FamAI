'use client'

import * as React from 'react'
import { format, parseISO } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Timer, Plus, X, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { cn } from '@/lib/utils'
import type { DeadManSwitch, DMSContact } from '@/types/settings'

interface DMSSettingsProps {
  settings: DeadManSwitch
  onChange: (data: Partial<DeadManSwitch>) => void
  className?: string
}

export function DMSSettings({
  settings,
  onChange,
  className,
}: DMSSettingsProps) {
  const [newContactName, setNewContactName] = React.useState('')
  const [newContactPhone, setNewContactPhone] = React.useState('')
  const [newContactEmail, setNewContactEmail] = React.useState('')

  const handleAddContact = () => {
    if (newContactName && (newContactPhone || newContactEmail)) {
      const newContact: DMSContact = {
        contact_id: `dms-${Date.now()}`,
        name: newContactName,
        phone: newContactPhone,
        email: newContactEmail || undefined,
      }
      onChange({ contacts: [...settings.contacts, newContact] })
      setNewContactName('')
      setNewContactPhone('')
      setNewContactEmail('')
    }
  }

  const handleRemoveContact = (contactId: string) => {
    onChange({
      contacts: settings.contacts.filter((c) => c.contact_id !== contactId),
    })
  }

  return (
    <div className={cn('space-y-4', className)}>
      {/* Main Toggle */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Timer className="h-5 w-5 text-orange-500" />
              Dead Man&apos;s Switch
            </CardTitle>
            <Switch
              checked={settings.enabled}
              onCheckedChange={(enabled) => onChange({ enabled })}
            />
          </div>
        </CardHeader>
        {settings.enabled && (
          <CardContent className="space-y-6">
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Если вы не будете активны в течение указанного времени, система
                автоматически отправит сообщение вашим контактам.
              </AlertDescription>
            </Alert>

            {/* Days Inactive */}
            <div className="space-y-2">
              <Label>Дней без активности</Label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min={1}
                  max={365}
                  value={settings.days_inactive}
                  onChange={(e) =>
                    onChange({ days_inactive: Number(e.target.value) })
                  }
                  className="w-24"
                />
                <span className="text-sm text-muted-foreground">дней</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Сообщение будет отправлено после {settings.days_inactive} дней
                без активности
              </p>
            </div>

            {/* Message */}
            <div className="space-y-2">
              <Label>Сообщение</Label>
              <Textarea
                value={settings.message}
                onChange={(e) => onChange({ message: e.target.value })}
                placeholder="Текст сообщения..."
                rows={4}
              />
            </div>

            {/* Last Activity */}
            {settings.last_activity && (
              <div className="rounded-lg bg-muted p-3 text-sm">
                <span className="text-muted-foreground">
                  Последняя активность:{' '}
                </span>
                <span className="font-medium">
                  {format(parseISO(settings.last_activity), 'd MMMM yyyy, HH:mm', {
                    locale: ru,
                  })}
                </span>
              </div>
            )}
          </CardContent>
        )}
      </Card>

      {/* DMS Contacts */}
      {settings.enabled && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Контакты для уведомления</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Contact List */}
            {settings.contacts.length > 0 ? (
              <div className="space-y-2">
                {settings.contacts.map((contact) => (
                  <div
                    key={contact.contact_id}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div>
                      <p className="font-medium">{contact.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {contact.phone}
                        {contact.email && ` • ${contact.email}`}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveContact(contact.contact_id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Добавьте контакты для уведомления
              </p>
            )}

            {/* Add Contact */}
            <div className="space-y-3 rounded-lg border p-3">
              <Label>Добавить контакт</Label>
              <div className="grid gap-2">
                <Input
                  value={newContactName}
                  onChange={(e) => setNewContactName(e.target.value)}
                  placeholder="Имя"
                />
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    value={newContactPhone}
                    onChange={(e) => setNewContactPhone(e.target.value)}
                    placeholder="Телефон"
                  />
                  <Input
                    value={newContactEmail}
                    onChange={(e) => setNewContactEmail(e.target.value)}
                    placeholder="Email (опционально)"
                  />
                </div>
              </div>
              <Button
                variant="outline"
                onClick={handleAddContact}
                disabled={!newContactName || (!newContactPhone && !newContactEmail)}
              >
                <Plus className="mr-2 h-4 w-4" />
                Добавить
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
