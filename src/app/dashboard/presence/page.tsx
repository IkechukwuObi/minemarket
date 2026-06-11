import Link from "next/link"
import { TrendingUp } from "lucide-react"

import { getMyMines, getEnquiriesByMineIds } from "@/lib/data"
import { buildPresenceReport } from "@/lib/reports/presence"
import { PresenceReport } from "@/components/dashboard/PresenceReport"
import { Button } from "@/components/ui/button"

export const metadata = { title: "Digital Presence | OreDesk" }

export default async function PresencePage() {
  const mines = await getMyMines()
  const enquiries = await getEnquiriesByMineIds(mines.map((m) => m.id))
  const reports = mines.map((m) => buildPresenceReport(m, enquiries))

  return (
    <div>
      <div className="flex items-center gap-2">
        <TrendingUp className="size-6 text-gold" />
        <h1 className="font-mega text-3xl text-white">Digital Presence</h1>
      </div>
      <p className="mt-1 max-w-2xl text-white/60">
        The reach each of your listings attracts: verified buyer enquiries, the countries they come
        from, and the monthly volume they are seeking. This is the proof of demand OreDesk puts to work for you.
      </p>

      {reports.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-white/15 bg-obsidian-2 p-12 text-center">
          <TrendingUp className="mx-auto size-8 text-gold" />
          <p className="mt-3 font-semibold text-white">No listings yet</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-white/60">
            List your mine to start attracting verified buyer demand. Your reach report appears here as
            enquiries arrive.
          </p>
          <Button asChild className="mt-4 bg-gold text-navy hover:bg-gold-light">
            <Link href="/submit-mine">List your mine</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {reports.map((r) => (
            <PresenceReport key={r.mineId} report={r} />
          ))}
        </div>
      )}
    </div>
  )
}
