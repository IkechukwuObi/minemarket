"use client"

import { useEffect } from "react"
import Link from "next/link"
import { AlertTriangle, RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="obsidian-scene grain flex min-h-[80vh] w-full flex-col items-center justify-center px-4 py-16 text-center text-white">
      <div className="ore-fill flex size-14 items-center justify-center rounded-2xl text-obsidian">
        <AlertTriangle className="size-7" />
      </div>
      <h1 className="font-mega mt-6 text-4xl text-white">Something went wrong</h1>
      <p className="mt-3 max-w-md text-sm text-white/60">
        We hit an unexpected error while loading this page. You can try again, or head
        back to the homepage.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button onClick={() => reset()} className="bg-gold text-navy hover:bg-gold-light">
          <RotateCcw className="size-4" /> Try again
        </Button>
        <Button asChild variant="outline" className="border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </main>
  )
}
