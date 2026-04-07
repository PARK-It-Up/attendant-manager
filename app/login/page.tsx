"use client"

import { FormEvent, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, ShieldCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { hasAccessToken } from "@/lib/auth"
import { loginAttendant } from "@/lib/api-client"
import type { ApiError } from "@/lib/types"

function getErrorMessage(err: unknown) {
  const apiError = err as ApiError
  if (apiError.error) return apiError.error
  if (apiError.detail) return apiError.detail
  if (apiError.non_field_errors?.length) return apiError.non_field_errors[0]
  return "Unable to login"
}

export default function LoginPage() {
  const router = useRouter()
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (hasAccessToken()) {
      router.replace("/dashboard")
    }
  }, [router])

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      await loginAttendant(phone.trim(), password)
      router.replace("/dashboard")
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_top_right,var(--color-primary)_0%,transparent_35%),linear-gradient(to_bottom,var(--color-background),var(--color-muted)/20)] p-4">
      <Card className="w-full max-w-md border-2 border-border/70 shadow-[8px_8px_0_0_var(--color-border)]">
        <CardHeader>
          <div className="mb-2 inline-flex w-fit items-center gap-2 border border-primary/40 bg-primary/10 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.24em] text-primary">
            <ShieldCheck className="size-3" />
            Attendant Access
          </div>
          <CardTitle>Hospital Parking Control</CardTitle>
          <CardDescription>Sign in with attendant credentials to operate entry and exit gates.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="space-y-1">
              <label htmlFor="phone" className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Phone
              </label>
              <Input
                id="phone"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="9998887776"
                required
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="password" className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Password
              </label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            {error ? <p className="border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p> : null}

            <Button type="submit" className="w-full justify-center" size="lg" disabled={isLoading}>
              {isLoading ? "Signing in..." : "Sign In"}
              <ArrowRight className="size-4" />
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
