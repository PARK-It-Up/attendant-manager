"use client"

import { FormEvent, useEffect, useMemo, useState } from "react"
import { ArrowDownRight, ArrowUpRight, RefreshCcw, Search, Ticket } from "lucide-react"

import { Topbar } from "@/components/dashboard/topbar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { createEntry, createExit, getActiveEntries, getZones } from "@/lib/api-client"
import { normalizePlateInput, validateIndianPlate } from "@/lib/plate-utils"
import { addExitHistory } from "@/lib/session-store"
import type { ActiveEntry, ApiError, EntryResponse, ExitResponse, ZoneStatus } from "@/lib/types"

const POLL_MS = 5000
const SUGGESTION_DEBOUNCE_MS = 250
const SUGGESTION_MIN_LEN = 3
const SUGGESTION_MAX_ITEMS = 5

function formatTimestamp(value: string) {
  return new Date(value).toLocaleTimeString()
}

function getErrorMessage(err: unknown) {
  const apiError = err as ApiError
  if (apiError.error) return apiError.error
  if (apiError.detail) return apiError.detail
  if (apiError.non_field_errors?.length) return apiError.non_field_errors[0]
  if (err instanceof Error && err.message) return err.message
  return "Request failed"
}

function zoneTone(zone: ZoneStatus) {
  if (zone.available === 0) return "text-destructive"
  if (zone.available <= Math.max(1, Math.floor(zone.capacity * 0.2))) return "text-amber-600"
  return "text-emerald-600"
}

export default function DashboardPage() {
  const [entryInput, setEntryInput] = useState("")
  const [exitCarInput, setExitCarInput] = useState("")
  const [entryResult, setEntryResult] = useState<EntryResponse | null>(null)
  const [exitResult, setExitResult] = useState<ExitResponse | null>(null)
  const [zones, setZones] = useState<ZoneStatus[]>([])
  const [exitSuggestions, setExitSuggestions] = useState<ActiveEntry[]>([])
  const [suggestionsLoading, setSuggestionsLoading] = useState(false)
  const [showExitSuggestions, setShowExitSuggestions] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  const entryPlate = useMemo(() => validateIndianPlate(entryInput), [entryInput])
  const exitPlate = useMemo(() => validateIndianPlate(exitCarInput), [exitCarInput])

  async function refreshData(showLoader = false) {
    try {
      if (showLoader) setRefreshing(true)
      const zonesData = await getZones()
      setZones(zonesData)
      setError(null)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      if (showLoader) setRefreshing(false)
    }
  }

  useEffect(() => {
    void refreshData(true)

    const timer = window.setInterval(() => {
      if (!document.hidden) {
        void refreshData()
      }
    }, POLL_MS)

    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!showExitSuggestions) return

    if (exitPlate.normalized.length < SUGGESTION_MIN_LEN) {
      setExitSuggestions([])
      setSuggestionsLoading(false)
      return
    }

    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      try {
        setSuggestionsLoading(true)
        const data = await getActiveEntries(exitPlate.normalized, controller.signal)
        setExitSuggestions(data.slice(0, SUGGESTION_MAX_ITEMS))
      } catch (err) {
        if (!(err instanceof DOMException && err.name === "AbortError")) {
          setExitSuggestions([])
        }
      } finally {
        setSuggestionsLoading(false)
      }
    }, SUGGESTION_DEBOUNCE_MS)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [exitPlate.normalized, showExitSuggestions])

  async function handleEntrySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setLoading(true)

    const normalizedCar = normalizePlateInput(entryInput)
    if (!normalizedCar) {
      setError("Provide a vehicle number")
      setLoading(false)
      return
    }
    if (!entryPlate.isValid) {
      setError("Enter a valid Indian number plate")
      setLoading(false)
      return
    }

    try {
      const data = await createEntry(normalizedCar)
      setEntryResult(data)
      setExitResult(null)
      setEntryInput("")
      await refreshData()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  async function handleExitSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setLoading(true)

    const car = normalizePlateInput(exitCarInput)

    if (!car) {
      setError("Provide a vehicle number")
      setLoading(false)
      return
    }
    if (!exitPlate.isValid) {
      setError("Enter a valid Indian number plate")
      setLoading(false)
      return
    }

    try {
      const data = await createExit(car)
      setExitResult(data)
      setEntryResult(null)
      addExitHistory({
        car_number: data.car_number,
        zone: data.zone,
        exit_time: data.exit_time,
        duration: data.duration,
      })
      setExitCarInput("")
      setExitSuggestions([])
      setShowExitSuggestions(false)
      await refreshData()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const occupancySummary = useMemo(() => {
    const capacity = zones.reduce((sum, zone) => sum + zone.capacity, 0)
    const occupied = zones.reduce((sum, zone) => sum + zone.occupied, 0)
    const available = zones.reduce((sum, zone) => sum + zone.available, 0)
    return { capacity, occupied, available }
  }, [zones])

  return (
    <div className="space-y-6 p-4 md:p-6">
      <Topbar title="Operator Dashboard" subtitle="Vehicle Entry and Exit Control" />

      {error ? (
        <div className="border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-bold uppercase tracking-[0.18em] text-destructive">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-[1.2fr_1.2fr_0.8fr]">
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <ArrowUpRight className="size-5 text-emerald-600" /> Vehicle Entry
            </CardTitle>
            <CardDescription>Register incoming vehicles and auto-assign a zone.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleEntrySubmit} className="space-y-3">
              <label className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Enter Vehicle Number</label>
              <Input
                value={entryInput}
                onChange={(event) => setEntryInput(normalizePlateInput(event.target.value))}
                placeholder="MH12AB1234"
                required
                className="h-14 text-2xl font-black tracking-wide"
              />
              {entryPlate.normalized ? (
                <div className="space-y-1">
                  <p
                    className={`text-[11px] font-bold uppercase tracking-[0.16em] ${
                      entryPlate.isValid ? "text-emerald-700" : "text-destructive"
                    }`}
                  >
                    {entryPlate.isValid ? "Valid Plate" : "Invalid Plate"}
                  </p>
                  {entryPlate.parts ? (
                    <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                      State {entryPlate.parts.state} • RTO {entryPlate.parts.rto} • Series {entryPlate.parts.series} • Number {entryPlate.parts.number}
                    </p>
                  ) : (
                    <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                      Use format like MH12AB1234 or BH01AB1234
                    </p>
                  )}
                </div>
              ) : null}
              <Button type="submit" disabled={loading} className="w-full" size="lg">
                <Ticket className="size-4" />
                Register Entry
              </Button>
            </form>

            {entryResult ? (
              <Card className="border-2 border-emerald-500/30 bg-emerald-500/5">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Badge variant="success">Entry Success</Badge>
                      <p className="mt-2 text-3xl font-black uppercase tracking-wide">{entryResult.car_number}</p>
                    </div>
                    <div className="border border-primary/30 bg-primary/10 px-4 py-2 text-center">
                      <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-primary">Assigned Zone</p>
                      <p className="text-4xl font-black text-primary">{entryResult.zone}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-sm">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Entry Time</p>
                    <p className="text-lg font-bold">{formatTimestamp(entryResult.entry_time)}</p>
                  </div>
                </CardContent>
              </Card>
            ) : null}
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <ArrowDownRight className="size-5 text-blue-600" /> Vehicle Exit
            </CardTitle>
            <CardDescription>Process exits by vehicle number.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleExitSubmit} className="space-y-3">
              <label className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Vehicle Number</label>
              <div className="relative">
                <Input
                  value={exitCarInput}
                  onChange={(event) => setExitCarInput(normalizePlateInput(event.target.value))}
                  onFocus={() => setShowExitSuggestions(true)}
                  onBlur={() => {
                    window.setTimeout(() => {
                      setShowExitSuggestions(false)
                    }, 120)
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      setShowExitSuggestions(false)
                    }
                  }}
                  placeholder="MH12AB1234"
                  className="h-12"
                />
                {showExitSuggestions && (suggestionsLoading || exitSuggestions.length > 0 || exitPlate.normalized.length >= SUGGESTION_MIN_LEN) ? (
                  <div className="absolute z-20 mt-1 w-full border border-border bg-background shadow-md">
                    {suggestionsLoading ? (
                      <p className="px-3 py-2 text-xs uppercase tracking-[0.16em] text-muted-foreground">Searching...</p>
                    ) : exitSuggestions.length ? (
                      exitSuggestions.map((entry) => (
                        <button
                          type="button"
                          key={`${entry.car_number}-${entry.entry_time}`}
                          className="flex w-full items-center justify-between border-b border-border px-3 py-2 text-left last:border-b-0 hover:bg-muted/60"
                          onMouseDown={(event) => {
                            event.preventDefault()
                            setExitCarInput(entry.car_number)
                            setShowExitSuggestions(false)
                          }}
                        >
                          <span className="font-bold uppercase tracking-wide">{entry.car_number}</span>
                          <span className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Zone {entry.zone}</span>
                        </button>
                      ))
                    ) : (
                      <p className="px-3 py-2 text-xs uppercase tracking-[0.16em] text-muted-foreground">No matches found</p>
                    )}
                  </div>
                ) : null}
              </div>
              {exitPlate.normalized ? (
                <div className="space-y-1">
                  <p
                    className={`text-[11px] font-bold uppercase tracking-[0.16em] ${
                      exitPlate.isValid ? "text-emerald-700" : "text-destructive"
                    }`}
                  >
                    {exitPlate.isValid ? "Valid Plate" : "Invalid Plate"}
                  </p>
                  {exitPlate.parts ? (
                    <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                      State {exitPlate.parts.state} • RTO {exitPlate.parts.rto} • Series {exitPlate.parts.series} • Number {exitPlate.parts.number}
                    </p>
                  ) : (
                    <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                      Use format like MH12AB1234 or BH01AB1234
                    </p>
                  )}
                </div>
              ) : null}
              <Button type="submit" disabled={loading} className="w-full" size="lg" variant="secondary">
                Process Exit
              </Button>
            </form>

            {exitResult ? (
              <Card className="border-2 border-blue-500/30 bg-blue-500/5">
                <CardHeader className="pb-3">
                  <Badge variant="info">Exit Success</Badge>
                  <div className="flex items-end justify-between gap-3">
                    <p className="text-3xl font-black uppercase tracking-wide">{exitResult.car_number}</p>
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Zone</p>
                      <p className="text-2xl font-black">{exitResult.zone}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-2 border border-border bg-muted/40 p-3 text-center">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Entry</p>
                      <p className="font-bold">{formatTimestamp(exitResult.entry_time)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Exit</p>
                      <p className="font-bold">{formatTimestamp(exitResult.exit_time)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Duration</p>
                      <p className="font-bold">{exitResult.duration}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : null}
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-base uppercase tracking-[0.16em]">
              Live Capacity
              <Button variant="ghost" size="xs" onClick={() => void refreshData(true)} disabled={refreshing}>
                <RefreshCcw className="size-3" />
                {refreshing ? "..." : "Refresh"}
              </Button>
            </CardTitle>
            <CardDescription>Auto-refresh every 5 seconds.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {zones.map((zone) => (
              <div key={zone.zone} className="border border-border p-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-black uppercase">Zone {zone.zone}</p>
                  <p className={`text-xs font-bold uppercase tracking-[0.15em] ${zoneTone(zone)}`}>
                    {zone.available}/{zone.capacity} free
                  </p>
                </div>
                <div className="mt-2 h-2 w-full bg-muted">
                  <div
                    className="h-full bg-primary"
                    style={{ width: `${zone.capacity ? (zone.occupied / zone.capacity) * 100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4">
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base uppercase tracking-[0.16em]">
              <Search className="size-4" /> Occupancy Summary
            </CardTitle>
            <CardDescription>Quick totals for current location.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="border border-border bg-muted/40 p-3">
                <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Capacity</p>
                <p className="text-2xl font-black">{occupancySummary.capacity}</p>
              </div>
              <div className="border border-border bg-destructive/5 p-3">
                <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Occupied</p>
                <p className="text-2xl font-black">{occupancySummary.occupied}</p>
              </div>
              <div className="border border-border bg-emerald-500/5 p-3">
                <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Available</p>
                <p className="text-2xl font-black">{occupancySummary.available}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
