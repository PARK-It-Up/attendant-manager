"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

import { hasAccessToken } from "@/lib/auth"

export default function HomePage() {
  const router = useRouter()

  useEffect(() => {
    if (hasAccessToken()) {
      router.replace("/dashboard")
      return
    }

    router.replace("/login")
  }, [router])

  return <div className="min-h-screen bg-background" />
}
