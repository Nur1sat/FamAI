"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Users, MessageSquare, Calendar, Menu } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { ROUTES } from "@/lib/constants"
import { useFeatureStore, type FeatureName } from "@/stores/feature-store"

interface NavItem {
  title: string
  url: string
  icon: React.ComponentType<{ className?: string }>
  feature?: FeatureName
}

const bottomNavItems: NavItem[] = [
  { title: "Главная", url: ROUTES.HOME, icon: Home },
  { title: "Контакты", url: ROUTES.CONTACTS, icon: Users, feature: "contacts" },
  { title: "Чаты", url: ROUTES.CHATS, icon: MessageSquare, feature: "chats" },
  { title: "Календарь", url: ROUTES.CALENDAR, icon: Calendar, feature: "calendar" },
]

export function MobileNav() {
  const pathname = usePathname()
  const isFeatureEnabled = useFeatureStore((s) => s.isFeatureEnabled)

  const filteredItems = bottomNavItems.filter(
    (item) => !item.feature || isFeatureEnabled(item.feature)
  )

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 flex h-16 items-center justify-around border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:hidden">
      {filteredItems.slice(0, 4).map((item) => {
        const isActive = pathname === item.url || (item.url !== "/" && pathname.startsWith(item.url))
        return (
          <Link
            key={item.url}
            href={item.url}
            className={cn(
              "flex flex-col items-center justify-center gap-1 px-3 py-2 text-xs transition-colors",
              isActive
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <item.icon className={cn("size-5", isActive && "text-primary")} />
            <span className="truncate">{item.title}</span>
          </Link>
        )
      })}

      {/* Menu button for additional items */}
      <Sheet>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="flex flex-col items-center justify-center gap-1 px-3 py-2 h-auto text-xs text-muted-foreground hover:text-foreground"
          >
            <Menu className="size-5" />
            <span>Меню</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="bottom" className="h-auto pb-8">
          <SheetHeader>
            <SheetTitle>Меню</SheetTitle>
          </SheetHeader>
          <div className="mt-4 grid grid-cols-4 gap-4">
            {bottomNavItems.map((item) => {
              const isActive = pathname === item.url
              return (
                <Link
                  key={item.url}
                  href={item.url}
                  className={cn(
                    "flex flex-col items-center justify-center gap-2 rounded-lg p-3 text-sm transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <item.icon className="size-6" />
                  <span className="truncate text-xs">{item.title}</span>
                </Link>
              )
            })}
          </div>
        </SheetContent>
      </Sheet>
    </nav>
  )
}
