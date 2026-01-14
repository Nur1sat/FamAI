"use client"

import { Calendar as CalendarIcon } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function CalendarPage() {
  return (
    <div className="container mx-auto max-w-4xl py-8">
      <Card className="border-dashed">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-500/20 to-cyan-500/20">
            <CalendarIcon className="size-8 text-blue-500" />
          </div>
          <CardTitle className="text-2xl">Календарь</CardTitle>
          <CardDescription>
            Эта страница находится в разработке (Frontend 2 Sprint 2)
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center text-sm text-muted-foreground">
          <p>Здесь будет:</p>
          <ul className="mt-2 space-y-1">
            <li>• Полноценный календарь с событиями</li>
            <li>• Дни рождения контактов</li>
            <li>• Напоминания</li>
            <li>• Интеграция с Google Calendar</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
