"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { CarFront, Clock3, LayoutGrid, LogOut, Users } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/dashboard/exit-history", label: "Exit History", icon: Clock3 },
  { href: "/dashboard/active-users", label: "Active Users", icon: Users },
]

type SidebarProps = {
  onLogout: () => void
}

export function Sidebar({ onLogout }: SidebarProps) {
  const pathname = usePathname()

  return (
    <aside className="flex h-full flex-col border-r border-border bg-sidebar text-sidebar-foreground">
      <div className="border-b border-sidebar-border px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center border border-sidebar-border bg-primary/20">
            <CarFront className="size-5 text-primary" />
          </div>
          <div>
            <p className="text-xl font-black tracking-wide">Zone Control</p>
            <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Hospital Ops</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4">
        <p className="px-3 pb-2 text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Navigation</p>
        <div className="space-y-1">
          {navItems.map((item) => {
            const active = pathname === item.href
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 border px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition",
                  active
                    ? "border-primary/40 bg-primary/10 text-primary"
                    : "border-transparent text-muted-foreground hover:border-border hover:bg-muted/40 hover:text-foreground",
                )}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            )
          })}
        </div>
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <Button variant="outline" className="w-full justify-start" onClick={onLogout}>
          <LogOut className="size-4" />
          Logout
        </Button>
      </div>
    </aside>
  )
}
