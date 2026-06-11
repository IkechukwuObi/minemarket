import Link from "next/link"
import { Compass, Home, Pickaxe } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="obsidian-scene grain flex min-h-[80vh] w-full flex-col items-center justify-center px-4 py-16 text-center text-white">
      <div className="ore-fill flex size-14 items-center justify-center rounded-2xl text-obsidian">
        <Compass className="size-7" />
      </div>
      <p className="mt-6 text-sm font-semibold uppercase tracking-[0.25em] text-gold">
        Error 404
      </p>
      <h1 className="font-mega mt-2 text-5xl text-white">Page not found</h1>
      <p className="mt-3 max-w-md text-sm text-white/60">
        The page you are looking for does not exist or may have moved. Let us point you
        back to solid ground.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button asChild className="bg-gold text-navy hover:bg-gold-light">
          <Link href="/">
            <Home className="size-4" /> Back to home
          </Link>
        </Button>
        <Button asChild variant="outline" className="border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white">
          <Link href="/mines">
            <Pickaxe className="size-4" /> Browse Mines
          </Link>
        </Button>
      </div>
    </main>
  )
}
