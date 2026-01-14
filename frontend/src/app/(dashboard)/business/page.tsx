"use client"

import { Store } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function BusinessPage() {
  return (
    <div className="container mx-auto max-w-4xl py-8">
      <Card className="border-dashed">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-amber-500/20 to-orange-500/20">
            <Store className="size-8 text-amber-500" />
          </div>
          <CardTitle className="text-2xl">Бизнес</CardTitle>
          <CardDescription>
            Эта страница находится в разработке (Frontend 2 Sprint 4)
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center text-sm text-muted-foreground">
          <p>Здесь будет:</p>
          <ul className="mt-2 space-y-1">
            <li>• Управление бизнес-контактами</li>
            <li>• Воронка продаж</li>
            <li>• Статистика и отчёты</li>
            <li>• CRM функции</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
