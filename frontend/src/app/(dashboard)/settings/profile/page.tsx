"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function ProfileSettingsPage() {
  return (
    <div className="p-4 md:p-6">
      <Card>
        <CardHeader>
          <CardTitle>Профиль</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Настройки профиля будут доступны здесь.
        </CardContent>
      </Card>
    </div>
  )
}

