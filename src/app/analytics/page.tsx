import { SupplyByCommodityChart } from "@/components/market/MarketCharts"
import { getMines, getEnquiries } from "@/lib/data"
import { mineralConfig } from "@/lib/minerals"

export const metadata = { title: "Analytics Dashboard | OreDesk" }

const TABS = ["Overview", "Supply vs Demand", "Users", "Listing Performance", "Buyer Activity", "Export Reports"]

export default async function AnalyticsPage() {
  const [mines, enquiries] = await Promise.all([getMines(), getEnquiries()])
  const byCommodity = new Map<string, number>()
  const byProvince = new Map<string, number>()
  for (const m of mines) {
    const label = mineralConfig(m.mineral_types[0]).label
    byCommodity.set(label, (byCommodity.get(label) ?? 0) + 1)
    if (m.province) byProvince.set(m.province, (byProvince.get(m.province) ?? 0) + 1)
  }
  const commodityData = [...byCommodity.entries()].map(([commodity, listings]) => ({ commodity, listings })).sort((a, b) => b.listings - a.listings)
  const provinceData = [...byProvince.entries()].map(([commodity, listings]) => ({ commodity, listings })).sort((a, b) => b.listings - a.listings)

  const connections = enquiries.filter((e) => e.deal_desk_status === "connected").length

  const kpis = [
    { label: "Active Listings", value: mines.length },
    { label: "Pending Review", value: 0 },
    { label: "Total Enquiries", value: enquiries.length },
    { label: "Connections Made", value: connections },
    { label: "Enquiries This Month", value: enquiries.length },
    { label: "Registered Users", value: 1 },
  ]

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-12 animate-fadeInUp bg-obsidian text-white">
      <h1 className="font-mega text-3xl text-white">Analytics Dashboard</h1>
      <p className="mt-2 text-white/55">Full platform intelligence — admin only.</p>

      {/* Tab bar (Overview active) */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-white/10 pb-2 text-sm">
        {TABS.map((t, i) => (
          <span
            key={t}
            className={i === 0 ? "rounded-md bg-gold px-3 py-1.5 font-medium text-obsidian" : "px-3 py-1.5 text-white/60"}
          >
            {t}
          </span>
        ))}
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-xl border border-white/10 bg-obsidian-2 p-4">
            <dt className="text-xs uppercase tracking-wide text-white/55">{k.label}</dt>
            <dd className="mt-1 font-mega text-2xl text-gold">{k.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-obsidian-2 p-5">
          <h2 className="font-display font-semibold text-white">Active Listings by Commodity</h2>
          <div className="mt-3"><SupplyByCommodityChart data={commodityData} /></div>
        </div>
        <div className="rounded-xl border border-white/10 bg-obsidian-2 p-5">
          <h2 className="font-display font-semibold text-white">Top Producing Regions</h2>
          <div className="mt-3"><SupplyByCommodityChart data={provinceData} /></div>
        </div>
      </div>
    </main>
  )
}
