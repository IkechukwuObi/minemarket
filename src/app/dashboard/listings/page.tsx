import Link from "next/link"

import { getMyMines } from "@/lib/data"
import { calculateListingStrength, cn } from "@/lib/utils"
import { MineralDot } from "@/components/mines/MineralTag"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export const metadata = { title: "My Listings | OreDesk" }

const STATUS_STYLES: Record<string, string> = {
  approved: "bg-green-500/15 text-green-300 ring-1 ring-green-500/25",
  pending: "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/25",
  rejected: "bg-red-500/15 text-red-300 ring-1 ring-red-500/25",
}

export default async function DashboardListingsPage() {
  const listings = await getMyMines()

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-mega text-3xl text-white">My Listings</h1>
          <p className="mt-1 text-white/60">Manage your mine listings and listing strength.</p>
        </div>
        <Button asChild className="bg-gold text-obsidian hover:bg-gold-light">
          <Link href="/submit-mine">+ New Listing</Link>
        </Button>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-white/10 bg-obsidian-2">
        <Table>
          <TableHeader>
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead className="text-white/40">Mine</TableHead>
              <TableHead className="text-white/40">Mineral</TableHead>
              <TableHead className="text-white/40">Status</TableHead>
              <TableHead className="w-48 text-white/40">Listing Strength</TableHead>
              <TableHead className="text-right text-white/40">Enquiries</TableHead>
              <TableHead className="text-right text-white/40">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {listings.map((m) => {
              const strength = calculateListingStrength(m)
              return (
                <TableRow key={m.id} className="border-white/10 hover:bg-white/5">
                  <TableCell className="font-medium text-white">{m.name}</TableCell>
                  <TableCell className="text-white/80"><MineralDot mineral={m.mineral_types[0]} withLabel label={m.mineral_types[0]} /></TableCell>
                  <TableCell>
                    <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium capitalize", STATUS_STYLES[m.status] ?? "bg-white/10 text-white/70")}>
                      {m.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                        <div
                          className={cn("h-full rounded-full", strength >= 75 ? "bg-green-500" : strength >= 50 ? "bg-gold" : "bg-orange-500")}
                          style={{ width: `${strength}%` }}
                        />
                      </div>
                      <span className="w-10 text-right text-xs text-white/60">{strength}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right text-white/80">{m.total_enquiries_received}</TableCell>
                  <TableCell className="text-right">
                    <Button asChild size="sm" variant="outline" className="border-white/15 bg-transparent text-white hover:bg-white/5 hover:text-white">
                      <Link href={`/mines/${m.id}`}>View</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
