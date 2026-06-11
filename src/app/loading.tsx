import { Loader2 } from "lucide-react"

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 bg-obsidian px-4 text-center">
      <div className="ore-fill flex size-12 items-center justify-center rounded-xl text-obsidian">
        <Loader2 className="size-6 animate-spin" />
      </div>
      <p className="text-sm font-medium text-white/60">Loading OreDesk...</p>
      <div className="w-full max-w-3xl">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="animate-pulse rounded-xl border border-white/10 bg-obsidian-2 p-5"
            >
              <div className="h-4 w-1/3 rounded bg-white/10" />
              <div className="mt-3 h-5 w-2/3 rounded bg-white/10" />
              <div className="mt-4 h-3 w-full rounded bg-white/10" />
              <div className="mt-2 h-3 w-5/6 rounded bg-white/10" />
              <div className="mt-5 h-8 w-full rounded bg-white/10" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
