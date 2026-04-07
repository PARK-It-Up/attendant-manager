import type { Tokens } from "@/lib/types"

const STORAGE_KEY = "operator_tokens"

function isBrowser() {
  return typeof window !== "undefined"
}

export function getTokens(): Tokens | null {
  if (!isBrowser()) return null
  const raw = window.localStorage.getItem(STORAGE_KEY)
  if (!raw) return null

  try {
    const parsed = JSON.parse(raw) as Tokens
    if (typeof parsed.access === "string" && typeof parsed.refresh === "string") {
      return parsed
    }
  } catch {
    return null
  }

  return null
}

export function setTokens(tokens: Tokens) {
  if (!isBrowser()) return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens))
}

export function clearTokens() {
  if (!isBrowser()) return
  window.localStorage.removeItem(STORAGE_KEY)
}

export function hasAccessToken() {
  return Boolean(getTokens()?.access)
}
