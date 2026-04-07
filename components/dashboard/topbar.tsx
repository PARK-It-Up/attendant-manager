"use client"

import { useEffect, useState } from "react"

type TopbarProps = {
  title: string
  subtitle: string
}

export function Topbar({ title, subtitle }: TopbarProps) {
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    const update = () => setNow(new Date())
    update()
    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <header className="border-b border-border bg-background/80 px-4 py-4 backdrop-blur md:px-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-[0.08em] text-foreground">{title}</h1>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{subtitle}</p>
        </div>
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
          {now ? `${now.toLocaleDateString()} ${now.toLocaleTimeString()}` : "--/--/---- --:--:--"}
        </p>
      </div>
    </header>
  )
}
