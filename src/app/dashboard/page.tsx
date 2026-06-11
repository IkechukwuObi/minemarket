import Link from "next/link"
import { Pickaxe, Inbox, TrendingUp, Gauge, ArrowRight } from "lucide-react"

import { SAMPLE_MINES, SAMPLE_ENQUIRIES } from "@/lib/sample-data"
import { calculateListingStrength } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export const metadata = { title: "Dashboard | OreDesk" }

export default function DashboardPage() {
  const myListings = SAMPLE_MINES.slice(0, 3)
  const avgStrength = Math.round(
    myListings.reduce((s, m) => s + calculateListingStrength(m), 0) / Math.max(1, myListings.length)
  )
  const responded = SAMPLE_ENQUIRIES.filter((e) => e.status === "responded").length
  const responseRate = Math.round((responded / Math.max(1, SAMPLE_ENQUIRIES.length)) * 100)

  const stats = [
    { label: "Active Listings", value: myListings.length, icon: Pickaxe },
    { label: "Total Enquiries", value: SAMPLE_ENQUIRIES.length, icon: Inbox },
    { label: "Response Rate", value: `${responseRate}%`, icon: TrendingUp },
    { label: "Avg Listing Strength", value: `${avgStrength}/100`, icon: Gauge },
  ]

  return (
    <div>
      <h1 className="font-mega text-3xl text-white">Dashboard</h1>
      <p className="mt-1 text-white/60">Your listings, enquiries and account at a glance.</p>

      <dl className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-white/10 bg-obsidian-2 p-4">
            <s.icon className="size-5 text-gold" />
            <dt className="mt-2 text-xs uppercase tracking-wide text-white/55">{s.label}</dt>
            <dd className="mt-0.5 font-mega text-2xl text-gold">{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-white/10 bg-obsidian-2 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-white">Recent Enquiries</h2>
            <Link href="/dashboard/enquiries" className="inline-flex items-center gap-1 text-sm text-gold hover:underline">
              View all <ArrowRight className="size-4" />
            </Link>
          </div>
          <ul className="mt-3 divide-y divide-white/10">
            {SAMPLE_ENQUIRIES.slice(0, 4).map((e) => (
              <li key={e.id} className="flex items-center justify-between py-2 text-sm">
                <span className="text-white/80">{e.buyer_company} · {e.mineral}</span>
                <span className="text-white/45">{e.volume.toLocaleString("en-ZA").replace(/,/g, " ")}t</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-white/10 bg-obsidian-2 p-5">
          <h2 className="font-display font-semibold text-white">Quick Actions</h2>
          <div className="mt-3 flex flex-col gap-2">
            <Button asChild className="bg-gold text-obsidian hover:bg-gold-light">
              <Link href="/submit-mine">List a New Mine</Link>
            </Button>
            <Button asChild variant="outline" className="border-white/15 bg-transparent text-white hover:bg-white/5 hover:text-white">
              <Link href="/dashboard/listings">Manage Listings</Link>
            </Button>
            <Button asChild variant="outline" className="border-white/15 bg-transparent text-white hover:bg-white/5 hover:text-white">
              <Link href="/dashboard/alerts">Set Up Commodity Alerts</Link>
            </Button>
          </div>
        </section>
      </div>
    </div>
  )
}
