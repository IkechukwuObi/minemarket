import { Inbox, Globe2, Boxes, Gauge, ShieldCheck, TrendingUp } from "lucide-react"

import type { PresenceReport as Report } from "@/lib/reports/presence"
import { MineralDot } from "@/components/mines/MineralTag"

function fmtTonnes(n: number) {
  if (!n) return "0"
  return n.toLocaleString("en-ZA").replace(/,/g, " ")
}

function Stat({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
  sub?: string
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-obsidian-2 p-4">
      <div className="flex items-center gap-2 text-white/45">
        <Icon className="size-4" />
        <span className="text-xs uppercase tracking-wide">{label}</span>
      </div>
      <div className="mt-1 font-mega text-2xl text-gold">{value}</div>
      {sub && <div className="mt-0.5 text-xs text-white/45">{sub}</div>}
    </div>
  )
}

/** The per-listing reach summary shown to operators (and used in the pitch to miners). */
export function PresenceReport({ report }: { report: Report }) {
  const hasDemand = report.enquiriesReceived > 0

  return (
    <section className="ore-glow rounded-2xl border border-white/10 bg-obsidian-2 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MineralDot mineral={report.topCommodityInterest ?? undefined} />
          <h2 className="font-display text-lg font-bold text-white">{report.mineName}</h2>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-gold/10 px-2.5 py-0.5 text-xs font-semibold text-gold">
          <TrendingUp className="size-3" /> Digital Presence
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Stat icon={Inbox} label="Enquiries" value={String(report.enquiriesReceived)} sub="verified buyer enquiries" />
        <Stat icon={Globe2} label="Countries" value={String(report.countriesCount)} sub={`${report.internationalShare}% international`} />
        <Stat icon={Boxes} label="Demand" value={`${fmtTonnes(report.totalMonthlyVolumeDemanded)} t`} sub="monthly volume sought" />
        <Stat icon={TrendingUp} label="Response" value={`${report.responseRate}%`} sub={`${report.responded} responded`} />
        <Stat icon={Gauge} label="Strength" value={`${report.listingStrength}/100`} sub="listing completeness" />
        <Stat icon={ShieldCheck} label="Intl. Ready" value={`${report.intlReadiness}/5`} sub="export readiness" />
      </div>

      {/* Buyer reach */}
      <div className="mt-5">
        <h3 className="text-sm font-semibold text-white">Buyer reach</h3>
        {report.countriesCount > 0 ? (
          <div className="mt-2 flex flex-wrap gap-2">
            {report.buyerCountries.map((c) => (
              <span key={c} className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70">
                <Globe2 className="size-3" /> {c}
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-1 text-sm text-white/45">
            No enquiries yet. As verified buyers find this listing, their countries and demand appear here.
          </p>
        )}
      </div>

      {/* Recent demand */}
      {hasDemand && (
        <div className="mt-5">
          <h3 className="text-sm font-semibold text-white">Recent demand</h3>
          <ul className="mt-2 divide-y divide-white/10 rounded-xl border border-white/10">
            {report.recent.map((r, i) => (
              <li key={i} className="flex items-center justify-between gap-3 px-4 py-2 text-sm">
                <span className="text-white/75">
                  A buyer{r.country && r.country !== "South Africa" ? ` from ${r.country}` : r.country ? " in South Africa" : ""} needs{" "}
                  <span className="font-semibold text-gold">
                    {r.volume ? `${fmtTonnes(r.volume)}t` : "supply"}{r.mineral ? ` of ${r.mineral}` : ""}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

export default PresenceReport
