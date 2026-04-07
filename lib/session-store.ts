import type { ExitHistoryItem } from "@/lib/types"

const EXIT_HISTORY_KEY = "operator_exit_history"
const MAX_ITEMS = 50

function isBrowser() {
  return typeof window !== "undefined"
}

export function getExitHistory(): ExitHistoryItem[] {
  if (!isBrowser()) return []
  const raw = window.localStorage.getItem(EXIT_HISTORY_KEY)
  if (!raw) return []

  try {
    const parsed = JSON.parse(raw) as ExitHistoryItem[]
    if (Array.isArray(parsed)) return parsed
  } catch {
    return []
  }

  return []
}

export function addExitHistory(item: ExitHistoryItem) {
  if (!isBrowser()) return
  const current = getExitHistory()
  const next = [item, ...current].slice(0, MAX_ITEMS)
  window.localStorage.setItem(EXIT_HISTORY_KEY, JSON.stringify(next))
}
