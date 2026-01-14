"use client"

import type { ReactNode } from "react"
import { AuthGuard } from "@/components/common/auth-guard"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { Header } from "@/components/layout/header"
import { MobileNav } from "@/components/layout/mobile-nav"

interface DashboardLayoutProps {
  children: ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <AuthGuard>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          <Header />
          <main className="flex-1 overflow-auto pb-16 md:pb-0">{children}</main>
        </SidebarInset>
        <MobileNav />
      </SidebarProvider>
    </AuthGuard>
  )
}
