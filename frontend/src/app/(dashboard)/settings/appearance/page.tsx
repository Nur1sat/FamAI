"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function AppearanceSettingsPage() {
  return (
    <div className="p-4 md:p-6">
      <Card>
        <CardHeader>
          <CardTitle>Внешний вид</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Настройки темы и языка будут доступны здесь.
        </CardContent>
      </Card>
    </div>
  )
}

