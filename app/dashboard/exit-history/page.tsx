"use client"

import { useEffect, useState } from "react"

import { Topbar } from "@/components/dashboard/topbar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getExitHistory } from "@/lib/session-store"
import type { ExitHistoryItem } from "@/lib/types"

export default function ExitHistoryPage() {
  const [items, setItems] = useState<ExitHistoryItem[]>([])

  useEffect(() => {
    const initial = window.setTimeout(() => {
      setItems(getExitHistory())
    }, 0)

    return () => window.clearTimeout(initial)
  }, [])

  return (
    <div className="space-y-6 p-4 md:p-6">
      <Topbar title="Exit History" subtitle="Recent processed exits from this terminal" />

      <Card className="border-2">
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base uppercase tracking-[0.2em]">Recent Exits</CardTitle>
            <CardDescription>Stored from successful exit operations in this browser.</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={() => setItems(getExitHistory())}>
            Refresh
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {items.map((item, index) => (
            <div key={`${item.car_number}-${item.exit_time}-${index}`} className="flex flex-wrap items-center justify-between gap-2 border border-border px-3 py-2">
              <div>
                <p className="font-black uppercase">{item.car_number}</p>
                <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Exited at {new Date(item.exit_time).toLocaleTimeString()}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="neutral">Zone {item.zone}</Badge>
                <Badge variant="info">{item.duration}</Badge>
              </div>
            </div>
          ))}

          {!items.length ? <p className="text-sm text-muted-foreground">No exits recorded yet.</p> : null}
        </CardContent>
      </Card>
    </div>
  )
}
