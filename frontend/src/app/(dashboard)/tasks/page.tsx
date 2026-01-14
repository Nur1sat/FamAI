"use client"

import { CheckSquare } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function TasksPage() {
  return (
    <div className="container mx-auto max-w-4xl py-8">
      <Card className="border-dashed">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-green-500/20 to-emerald-500/20">
            <CheckSquare className="size-8 text-green-500" />
          </div>
          <CardTitle className="text-2xl">Задачи</CardTitle>
          <CardDescription>
            Эта страница находится в разработке (Frontend 2 Sprint 3)
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center text-sm text-muted-foreground">
          <p>Здесь будет:</p>
          <ul className="mt-2 space-y-1">
            <li>• Список задач с приоритетами</li>
            <li>• Привязка задач к контактам</li>
            <li>• Дедлайны и напоминания</li>
            <li>• Kanban доска</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
