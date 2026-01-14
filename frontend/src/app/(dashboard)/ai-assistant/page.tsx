"use client"

import { Bot } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function AIAssistantPage() {
  return (
    <div className="container mx-auto max-w-4xl py-8">
      <Card className="border-dashed">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-violet-500/20 to-purple-500/20">
            <Bot className="size-8 text-violet-500" />
          </div>
          <CardTitle className="text-2xl">AI Ассистент</CardTitle>
          <CardDescription>
            Эта страница находится в разработке (Frontend 2 Sprint 5)
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center text-sm text-muted-foreground">
          <p>Здесь будет:</p>
          <ul className="mt-2 space-y-1">
            <li>• Чат с AI помощником</li>
            <li>• Генерация сообщений</li>
            <li>• Анализ переписки</li>
            <li>• Умные подсказки</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
