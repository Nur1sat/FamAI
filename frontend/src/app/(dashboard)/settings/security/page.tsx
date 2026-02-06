"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function SecuritySettingsPage() {
  return (
    <div className="p-4 md:p-6">
      <Card>
        <CardHeader>
          <CardTitle>Безопасность</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Настройки безопасности будут доступны здесь.
        </CardContent>
      </Card>
    </div>
  )
}

