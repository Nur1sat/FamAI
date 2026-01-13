'use client'

import * as React from 'react'
import { Settings, Sliders, AlertTriangle, Timer, Bell } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  GeneralSettings,
  FeaturesSettings,
  SOSSettings,
  DMSSettings,
  NotificationSettings,
} from '@/components/settings'
import {
  useSettings,
  useFeatures,
  useSOSSettings,
  useDeadManSwitch,
} from '@/hooks/use-settings'

export default function SettingsDemoPage() {
  const { settings, updateSettings } = useSettings()
  const { features, toggleFeature } = useFeatures()
  const { sosSettings, updateSOSSettings } = useSOSSettings()
  const { dmsSettings, updateDMSSettings } = useDeadManSwitch()

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Header */}
        <div className="space-y-1">
          <h1 className="text-2xl font-bold md:text-3xl">Settings Demo</h1>
          <p className="text-muted-foreground">
            Sprint 9 - Settings Pages (Frontend 2)
          </p>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="general" className="space-y-4">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="general" className="gap-2">
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Основные</span>
            </TabsTrigger>
            <TabsTrigger value="features" className="gap-2">
              <Sliders className="h-4 w-4" />
              <span className="hidden sm:inline">Функции</span>
            </TabsTrigger>
            <TabsTrigger value="notifications" className="gap-2">
              <Bell className="h-4 w-4" />
              <span className="hidden sm:inline">Уведомления</span>
            </TabsTrigger>
            <TabsTrigger value="sos" className="gap-2">
              <AlertTriangle className="h-4 w-4" />
              <span className="hidden sm:inline">SOS</span>
            </TabsTrigger>
            <TabsTrigger value="dms" className="gap-2">
              <Timer className="h-4 w-4" />
              <span className="hidden sm:inline">DMS</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-4">
            <GeneralSettings
              settings={settings}
              onChange={updateSettings}
            />
          </TabsContent>

          <TabsContent value="features">
            <FeaturesSettings
              features={features}
              onToggle={toggleFeature}
            />
          </TabsContent>

          <TabsContent value="notifications">
            <NotificationSettings
              settings={settings.notifications}
              onChange={(notifications) =>
                updateSettings({
                  notifications: { ...settings.notifications, ...notifications },
                })
              }
            />
          </TabsContent>

          <TabsContent value="sos">
            <SOSSettings
              settings={sosSettings}
              onChange={updateSOSSettings}
            />
          </TabsContent>

          <TabsContent value="dms">
            <DMSSettings
              settings={dmsSettings}
              onChange={updateDMSSettings}
            />
          </TabsContent>
        </Tabs>

        {/* Info */}
        <div className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
          <p>
            🔧 <strong>Demo Mode:</strong> Настройки сохраняются локально в state
          </p>
        </div>
      </div>
    </div>
  )
}
