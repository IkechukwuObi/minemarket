import Link from "next/link"
import { Lock } from "lucide-react"

import { SupplyByCommodityChart, SupplyVsDemandChart } from "@/components/market/MarketCharts"
import { BUYER_NEEDS } from "@/lib/sample-data"
import { getMines, getCurrentUser } from "@/lib/data"
import { mineralConfig } from "@/lib/minerals"
import { Reveal } from "@/components/marketing/Reveal"
import { HeroVideo } from "@/components/marketing/HeroVideo"
import { Button } from "@/components/ui/button"

export const metadata = { title: "Market Pulse | OreDesk" }

/** Wraps premium content. Signed-in users see it; everyone else gets a blurred
 *  teaser with a sign-in CTA (the real data is never sent to the client). */
function Gated({
  authed,
  children,
  teaser,
}: {
  authed: boolean
  children: React.ReactNode
  teaser: React.ReactNode
}) {
  if (authed) return <>{children}</>
  return (
    <div className="relative overflow-hidden rounded-2xl">
      <div aria-hidden className="pointer-events-none select-none blur-[5px]">
        {teaser}
      </div>
      <div className="glass-dark absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
        <span className="ore-fill flex size-10 items-center justify-center rounded-full text-obsidian">
          <Lock className="size-5" />
        </span>
        <p className="max-w-xs text-sm font-medium text-white/80">
          Sign in to unlock buyer requirements and commodity analytics
        </p>
        <div className="flex items-center gap-3">
          <Button asChild className="rounded-full bg-gold text-obsidian hover:bg-gold-light">
            <Link href="/auth/login?next=/market-pulse">Sign in</Link>
          </Button>
          <Link href="/auth/register" className="text-sm font-medium text-gold hover:underline">
            Create a free account
          </Link>
        </div>
      </div>
    </div>
  )
}

const PRICE_CONTEXT = [
  { commodity: "Gold", price: "$2,350 / oz", change: "+1.8%", up: true },
  { commodity: "Platinum", price: "$1,010 / oz", change: "-0.6%", up: false },
  { commodity: "Chrome", price: "$305 / t", change: "+4.1%", up: true },
  { commodity: "Manganese", price: "$4.85 / dmtu", change: "+2.2%", up: true },
  { commodity: "Coal (API4)", price: "$118 / t", change: "-1.3%", up: false },
  { commodity: "Iron Ore (62% Fe)", price: "$104 / t", change: "-0.9%", up: false },
]

export default async function MarketPulsePage() {
  const mines = await getMines()
  const authed = Boolean(await getCurrentUser())
  // Supply by commodity (from listings)
  const supplyMap = new Map<string, number>()
  for (const m of mines) {
    const label = mineralConfig(m.mineral_types[0]).label
    supplyMap.set(label, (supplyMap.get(label) ?? 0) + 1)
  }
  const supply = [...supplyMap.entries()]
    .map(([commodity, listings]) => ({ commodity, listings }))
    .sort((a, b) => b.listings - a.listings)

  // Demand by commodity (from buyer needs)
  const demandMap = new Map<string, number>()
  for (const b of BUYER_NEEDS) {
    const label = mineralConfig(b.commodity).label
    demandMap.set(label, (demandMap.get(label) ?? 0) + 1)
  }

  const commodities = [...new Set([...supplyMap.keys(), ...demandMap.keys()])]
  const supplyDemand = commodities.map((commodity) => ({
    commodity,
    supply: supplyMap.get(commodity) ?? 0,
    demand: demandMap.get(commodity) ?? 0,
  }))

  const kpis = [
    { label: "Active Listings", value: String(mines.length) },
    { label: "Provinces Covered", value: "9" },
    { label: "Commodities Tracked", value: String(PRICE_CONTEXT.length) },
    { label: "Open Tenders", value: "0" },
    { label: "Most Demanded", value: supply[0]?.commodity ?? "—" },
    { label: "Listing Commission", value: "0%" },
  ]

  return (
    <main className="bg-obsidian text-white">
      <section className="relative isolate overflow-hidden obsidian-scene grain border-b border-white/10">
        <HeroVideo src="/hero-mine-2.mp4" />
        <div className="mx-auto w-full max-w-7xl px-4 py-16 animate-fadeInUp">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Market intelligence</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="font-mega text-5xl text-white sm:text-6xl">Market Pulse</h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-gold/30 bg-gold/10 px-2.5 py-0.5 text-xs font-semibold text-gold">
              Indicative
            </span>
          </div>
          <p className="mt-3 max-w-2xl text-white/60">
            SA minerals market intelligence — indicative reference prices and illustrative demand while OreDesk
            builds its live data feeds.
          </p>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-4 py-12">
        {/* KPIs */}
        <Reveal>
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {kpis.map((k) => (
              <div key={k.label} className="rounded-2xl border border-white/10 bg-obsidian-2 p-4">
                <dt className="text-xs uppercase tracking-wide text-white/45">{k.label}</dt>
                <dd className="ore-text mt-1 text-lg font-bold">{k.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        {!authed && (
          <p className="mt-6 rounded-2xl border border-gold/30 bg-gold/5 px-4 py-3 text-sm text-white/70">
            You are viewing the public snapshot.{" "}
            <Link href="/auth/login?next=/market-pulse" className="font-semibold text-gold hover:underline">Sign in</Link>{" "}
            to unlock buyer requirements and commodity analytics.
          </p>
        )}

        {/* Public: supply/demand gap + international prices */}
        <Reveal>
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-obsidian-2 p-5">
              <h2 className="font-display font-semibold text-white">Supply vs Demand Gap</h2>
              <p className="text-xs text-white/45">Red = undersupplied (demand exceeds listings)</p>
              <div className="mt-3"><SupplyVsDemandChart data={supplyDemand} /></div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-obsidian-2 p-5">
              <h2 className="font-display font-semibold text-white">International Price Context</h2>
              <p className="text-xs text-white/45">Indicative reference prices — illustrative, not for trading. A licensed live feed is on our roadmap.</p>
              <ul className="mt-3 divide-y divide-white/10">
                {PRICE_CONTEXT.map((p) => (
                  <li key={p.commodity} className="flex items-center justify-between py-2 text-sm">
                    <span className="text-white/70">{p.commodity}</span>
                    <span className="flex items-center gap-3">
                      <span className="font-medium text-white">{p.price}</span>
                      <span className={p.up ? "text-emerald-400" : "text-ember"}>{p.change}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>

        {/* Premium: commodity analytics + live buyer requirements (gated) */}
        <Reveal>
          <div className="mt-10 flex items-center gap-2">
            <h2 className="font-mega text-2xl text-white sm:text-3xl">Premium Intelligence</h2>
            {!authed && (
              <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-xs font-semibold text-white/70">
                <Lock className="size-3" /> Members
              </span>
            )}
          </div>
          <div className="mt-3 grid gap-6 lg:grid-cols-2">
            <Gated
              authed={authed}
              teaser={
                <div className="rounded-2xl border border-white/10 bg-obsidian-2 p-5">
                  <h2 className="font-display font-semibold text-white">Active Listings by Commodity</h2>
                  <p className="text-xs text-white/45">Supply on platform</p>
                  <div className="mt-3"><SupplyByCommodityChart data={supply.slice(0, 4)} /></div>
                </div>
              }
            >
              <div className="rounded-2xl border border-white/10 bg-obsidian-2 p-5">
                <h2 className="font-display font-semibold text-white">Active Listings by Commodity</h2>
                <p className="text-xs text-white/45">Supply on platform</p>
                <div className="mt-3"><SupplyByCommodityChart data={supply} /></div>
              </div>
            </Gated>

            <Gated
              authed={authed}
              teaser={
                <div className="rounded-2xl border border-white/10 bg-obsidian-2 p-5">
                  <h2 className="font-display font-semibold text-white">Buyer Requirements Feed</h2>
                  <p className="text-xs text-white/45">Illustrative anonymised buyer requirements</p>
                  <ul className="mt-3 divide-y divide-white/10">
                    {["1 500t of Chrome", "900t of Manganese", "2 000t of Coal", "500t of Gold"].map((s, i) => (
                      <li key={i} className="py-2 text-sm text-white/70">
                        A buyer from overseas needs <span className="font-semibold text-white">{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              }
            >
              <div className="rounded-2xl border border-white/10 bg-obsidian-2 p-5">
                <h2 className="font-display font-semibold text-white">Live Intelligence Feed</h2>
                <p className="text-xs text-white/45">Anonymised buyer requirements</p>
                <ul className="mt-3 divide-y divide-white/10">
                  {BUYER_NEEDS.map((b, i) => (
                    <li key={i} className="py-2 text-sm text-white/70">
                      A buyer{b.country !== "South Africa" ? ` from ${b.country}` : ""} needs{" "}
                      <span className="font-semibold text-white">
                        {b.tonnes.toLocaleString("en-ZA").replace(/,/g, " ")}t of {b.commodity}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </Gated>
          </div>
        </Reveal>
      </div>
    </main>
  )
}
