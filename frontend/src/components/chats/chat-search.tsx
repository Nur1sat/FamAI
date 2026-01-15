"use client"

import { Search, Filter } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Toggle } from "@/components/ui/toggle"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { useChatStore } from "@/stores/chat-store"

export function ChatSearch() {
  const filters = useChatStore((s) => s.filters)
  const setFilters = useChatStore((s) => s.setFilters)

  return (
    <div className="flex items-center gap-2 p-3">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Поиск чатов..."
          value={filters.search || ""}
          onChange={(e) => setFilters({ search: e.target.value || undefined })}
          className="pl-9"
        />
      </div>

      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="icon">
            <Filter className="size-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-56" align="end">
          <div className="space-y-4">
            <h4 className="font-medium">Фильтры</h4>

            <div className="flex items-center justify-between">
              <Label htmlFor="unread-only">Только непрочитанные</Label>
              <Switch
                id="unread-only"
                checked={filters.unread_only || false}
                onCheckedChange={(checked) => setFilters({ unread_only: checked || undefined })}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="archived">Показать архив</Label>
              <Switch
                id="archived"
                checked={filters.archived || false}
                onCheckedChange={(checked) => setFilters({ archived: checked || undefined })}
              />
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
