"use client"

import { FormEvent, useEffect, useState } from "react"
import { Search } from "lucide-react"

import { Topbar } from "@/components/dashboard/topbar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { getActiveEntries } from "@/lib/api-client"
import type { ActiveEntry, ApiError } from "@/lib/types"

const POLL_MS = 5000

function getErrorMessage(err: unknown) {
  const apiError = err as ApiError
  if (apiError.error) return apiError.error
  if (apiError.detail) return apiError.detail
  return "Unable to load active users"
}

export default function ActiveUsersPage() {
  const [query, setQuery] = useState("")
  const [appliedQuery, setAppliedQuery] = useState("")
  const [items, setItems] = useState<ActiveEntry[]>([])
  const [error, setError] = useState<string | null>(null)

  async function loadData(searchValue?: string) {
    try {
      const data = await getActiveEntries(searchValue)
      setItems(data)
      setError(null)
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  useEffect(() => {
    const initial = window.setTimeout(() => {
      void loadData(appliedQuery)
    }, 0)

    const timer = window.setInterval(() => {
      if (!document.hidden) {
        void loadData(appliedQuery)
      }
    }, POLL_MS)

    return () => {
      window.clearTimeout(initial)
      window.clearInterval(timer)
    }
  }, [appliedQuery])

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setAppliedQuery(query.trim())
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <Topbar title="Active Users" subtitle="Live vehicles currently inside your assigned location" />

      <Card className="border-2">
        <CardHeader>
          <CardTitle className="text-base uppercase tracking-[0.2em]">Search Active Vehicles</CardTitle>
          <CardDescription>Type full or partial car number. Data refreshes every 5 seconds.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <form onSubmit={onSubmit} className="flex gap-2">
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="DL8" />
            <Button type="submit" variant="secondary">
              <Search className="size-4" />
              Search
            </Button>
          </form>

          {error ? <p className="border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-bold uppercase tracking-[0.16em] text-destructive">{error}</p> : null}

          <div className="space-y-2">
            {items.map((item) => (
              <div key={`${item.car_number}-${item.entry_time}`} className="flex flex-wrap items-center justify-between gap-2 border border-border px-3 py-2">
                <div>
                  <p className="font-black uppercase">{item.car_number}</p>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Entry {new Date(item.entry_time).toLocaleTimeString()}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="info">Zone {item.zone}</Badge>
                </div>
              </div>
            ))}
            {!items.length ? <p className="text-sm text-muted-foreground">No active vehicles found.</p> : null}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
