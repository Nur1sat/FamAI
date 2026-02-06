"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function NotificationsSettingsPage() {
  return (
    <div className="p-4 md:p-6">
      <Card>
        <CardHeader>
          <CardTitle>Уведомления</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Настройки уведомлений будут доступны здесь.
        </CardContent>
      </Card>
    </div>
  )
}

