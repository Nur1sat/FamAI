"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function AISettingsPage() {
  return (
    <div className="p-4 md:p-6">
      <Card>
        <CardHeader>
          <CardTitle>AI Ассистент</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Настройки AI-ассистента будут доступны здесь.
        </CardContent>
      </Card>
    </div>
  )
}

