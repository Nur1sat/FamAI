'use client'

import * as React from 'react'
import { AlertTriangle, Plus, X, Phone, MessageSquare, MapPin } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'
import type { SOSSettings as SOSSettingsType, SOSContact } from '@/types/settings'

interface SOSSettingsProps {
  settings: SOSSettingsType
  onChange: (data: Partial<SOSSettingsType>) => void
  className?: string
}

export function SOSSettings({
  settings,
  onChange,
  className,
}: SOSSettingsProps) {
  const [newContactName, setNewContactName] = React.useState('')
  const [newContactPhone, setNewContactPhone] = React.useState('')

  const handleAddContact = () => {
    if (newContactName && newContactPhone) {
      const newContact: SOSContact = {
        contact_id: `sos-${Date.now()}`,
        name: newContactName,
        phone: newContactPhone,
        notify_sms: true,
        notify_call: true,
      }
      onChange({ contacts: [...settings.contacts, newContact] })
      setNewContactName('')
      setNewContactPhone('')
    }
  }

  const handleRemoveContact = (contactId: string) => {
    onChange({
      contacts: settings.contacts.filter((c) => c.contact_id !== contactId),
    })
  }

  const handleToggleAction = (
    actionType: 'sms' | 'call' | 'location'
  ) => {
    onChange({
      actions: settings.actions.map((a) =>
        a.type === actionType ? { ...a, enabled: !a.enabled } : a
      ),
    })
  }

  return (
    <div className={cn('space-y-4', className)}>
      {/* Main Toggle */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              SOS Защита
            </CardTitle>
            <Switch
              checked={settings.enabled}
              onCheckedChange={(enabled) => onChange({ enabled })}
            />
          </div>
        </CardHeader>
        {settings.enabled && (
          <CardContent className="space-y-6">
            {/* Code Word */}
            <div className="space-y-2">
              <Label>Кодовое слово</Label>
              <Input
                value={settings.code_word}
                onChange={(e) => onChange({ code_word: e.target.value })}
                placeholder="Введите кодовое слово"
              />
              <p className="text-xs text-muted-foreground">
                При получении этого слова в сообщении будет активирован SOS
              </p>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <Label>Действия при SOS</Label>
              <div className="space-y-2">
                {settings.actions.map((action) => (
                  <div
                    key={action.type}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div className="flex items-center gap-2">
                      {action.type === 'sms' && (
                        <MessageSquare className="h-4 w-4" />
                      )}
                      {action.type === 'call' && <Phone className="h-4 w-4" />}
                      {action.type === 'location' && (
                        <MapPin className="h-4 w-4" />
                      )}
                      <span>
                        {action.type === 'sms' && 'Отправить SMS'}
                        {action.type === 'call' && 'Позвонить'}
                        {action.type === 'location' && 'Отправить локацию'}
                      </span>
                    </div>
                    <Switch
                      checked={action.enabled}
                      onCheckedChange={() =>
                        handleToggleAction(action.type as 'sms' | 'call' | 'location')
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {/* SOS Contacts */}
      {settings.enabled && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">SOS Контакты</CardTitle>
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
                      </p>
                      <div className="mt-1 flex gap-2">
                        {contact.notify_sms && (
                          <Badge variant="secondary" className="text-xs">
                            SMS
                          </Badge>
                        )}
                        {contact.notify_call && (
                          <Badge variant="secondary" className="text-xs">
                            Звонок
                          </Badge>
                        )}
                      </div>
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
                Добавьте контакты, которым будет отправлено уведомление
              </p>
            )}

            {/* Add Contact */}
            <div className="space-y-3 rounded-lg border p-3">
              <Label>Добавить контакт</Label>
              <div className="grid gap-2 sm:grid-cols-2">
                <Input
                  value={newContactName}
                  onChange={(e) => setNewContactName(e.target.value)}
                  placeholder="Имя"
                />
                <Input
                  value={newContactPhone}
                  onChange={(e) => setNewContactPhone(e.target.value)}
                  placeholder="+7 777 123 4567"
                />
              </div>
              <Button
                variant="outline"
                onClick={handleAddContact}
                disabled={!newContactName || !newContactPhone}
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
