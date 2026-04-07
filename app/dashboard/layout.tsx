"use client"

import { useEffect, useSyncExternalStore } from "react"
import { usePathname, useRouter } from "next/navigation"

import { Sidebar } from "@/components/dashboard/sidebar"
import { clearTokens, hasAccessToken } from "@/lib/auth"

type DashboardLayoutProps = {
  children: React.ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const router = useRouter()
  const pathname = usePathname()
  const ready = useSyncExternalStore(
    () => () => {},
    () => hasAccessToken(),
    () => false,
  )

  useEffect(() => {
    if (!ready) {
      router.replace("/login")
    }
  }, [ready, router])

  function handleLogout() {
    clearTokens()
    router.replace("/login")
  }

  if (!ready) {
    return <div className="min-h-screen bg-background" />
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(to_bottom,var(--color-background),var(--color-muted)/30)]">
      <div className="grid min-h-screen md:grid-cols-[270px_1fr]">
        <Sidebar onLogout={handleLogout} />
        <main className="min-w-0 border-l border-border">
          <div key={pathname}>{children}</div>
        </main>
      </div>
    </div>
  )
}
