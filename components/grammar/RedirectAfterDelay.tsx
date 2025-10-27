"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"

export function RedirectAfterDelay({ to, delay }: { to: string; delay: number }) {
  const router = useRouter()

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push(to)
    }, delay)
    return () => clearTimeout(timer)
  }, [to, delay, router])

  return null
}
