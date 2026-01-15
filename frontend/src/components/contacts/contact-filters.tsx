"use client"

import { Search, SlidersHorizontal, X, LayoutGrid, List } from "lucide-react"

import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import { useContactStore } from "@/stores/contact-store"
import type { WarmthStatus, Closeness, ContactSort } from "@/types"

const warmthOptions: { value: WarmthStatus; label: string }[] = [
  { value: "green", label: "🟢 Активные" },
  { value: "yellow", label: "🟡 Требуют внимания" },
  { value: "red", label: "🔴 Холодные" },
]

const closenessOptions: { value: Closeness; label: string }[] = [
  { value: "close", label: "Близкие" },
  { value: "known", label: "Знакомые" },
  { value: "distant", label: "Далёкие" },
]

const sortOptions: { value: ContactSort["field"]; label: string }[] = [
  { value: "name", label: "По имени" },
  { value: "warmth", label: "По теплоте" },
  { value: "last_interaction", label: "По активности" },
  { value: "created_at", label: "По дате создания" },
]

interface ContactFiltersProps {
  className?: string
}

export function ContactFilters({ className }: ContactFiltersProps) {
  const filters = useContactStore((s) => s.filters)
  const sort = useContactStore((s) => s.sort)
  const viewMode = useContactStore((s) => s.viewMode)
  const setFilters = useContactStore((s) => s.setFilters)
  const setSort = useContactStore((s) => s.setSort)
  const setViewMode = useContactStore((s) => s.setViewMode)
  const resetFilters = useContactStore((s) => s.resetFilters)

  const hasFilters = !!(filters.warmth || filters.closeness || filters.tags?.length)

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {/* Search and Actions Row */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Поиск по имени или телефону..."
            value={filters.search || ""}
            onChange={(e) => setFilters({ search: e.target.value || undefined })}
            className="pl-9"
          />
        </div>

        {/* Filters Popover */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="gap-2">
              <SlidersHorizontal className="size-4" />
              Фильтры
              {hasFilters && (
                <Badge variant="secondary" className="ml-1 px-1.5">
                  {[filters.warmth, filters.closeness, filters.tags?.length].filter(Boolean).length}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80" align="end">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Фильтры</h4>
                {hasFilters && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={resetFilters}
                    className="h-auto px-2 py-1 text-xs"
                  >
                    Сбросить
                  </Button>
                )}
              </div>

              <Separator />

              {/* Warmth Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Теплота</label>
                <Select
                  value={filters.warmth || "all"}
                  onValueChange={(value) =>
                    setFilters({ warmth: value === "all" ? undefined : (value as WarmthStatus) })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Все" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Все</SelectItem>
                    {warmthOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Closeness Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Близость</label>
                <Select
                  value={filters.closeness || "all"}
                  onValueChange={(value) =>
                    setFilters({ closeness: value === "all" ? undefined : (value as Closeness) })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Все" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Все</SelectItem>
                    {closenessOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        {/* Sort */}
        <Select
          value={sort.field}
          onValueChange={(value) => setSort({ ...sort, field: value as ContactSort["field"] })}
        >
          <SelectTrigger className="w-[160px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Sort Order */}
        <Button
          variant="outline"
          size="icon"
          onClick={() => setSort({ ...sort, order: sort.order === "asc" ? "desc" : "asc" })}
          title={sort.order === "asc" ? "По возрастанию" : "По убыванию"}
        >
          {sort.order === "asc" ? "↑" : "↓"}
        </Button>

        {/* View Mode Toggle */}
        <div className="flex rounded-lg border">
          <Button
            variant={viewMode === "grid" ? "secondary" : "ghost"}
            size="icon-sm"
            onClick={() => setViewMode("grid")}
            className="rounded-r-none"
          >
            <LayoutGrid className="size-4" />
          </Button>
          <Button
            variant={viewMode === "list" ? "secondary" : "ghost"}
            size="icon-sm"
            onClick={() => setViewMode("list")}
            className="rounded-l-none"
          >
            <List className="size-4" />
          </Button>
        </div>
      </div>

      {/* Active Filters */}
      {hasFilters && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">Фильтры:</span>
          {filters.warmth && (
            <Badge variant="secondary" className="gap-1">
              {warmthOptions.find((o) => o.value === filters.warmth)?.label}
              <button
                onClick={() => setFilters({ warmth: undefined })}
                className="ml-1 rounded-full hover:bg-muted"
              >
                <X className="size-3" />
              </button>
            </Badge>
          )}
          {filters.closeness && (
            <Badge variant="secondary" className="gap-1">
              {closenessOptions.find((o) => o.value === filters.closeness)?.label}
              <button
                onClick={() => setFilters({ closeness: undefined })}
                className="ml-1 rounded-full hover:bg-muted"
              >
                <X className="size-3" />
              </button>
            </Badge>
          )}
        </div>
      )}
    </div>
  )
}
