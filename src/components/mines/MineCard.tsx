import Link from "next/link"
import { Star, MapPin, Globe, ShieldCheck, FlaskConical, ArrowUpRight } from "lucide-react"

import type { Mine } from "@/lib/types"
import { mineTypeLabel, mineralConfig } from "@/lib/minerals"
import { calculateIntlReadiness, cn, isDemoMine } from "@/lib/utils"

// Real mining stills (frames from the hosted mining footage) used as the card
// image when a listing has no photo of its own. Keyed by mineralConfig key.
const COMMODITY_IMG: Record<string, string> = {
  gold: "/mine/a-2.png",
  chrome: "/mine/a-9.png",
  manganese: "/mine/a-16.png",
  coal: "/mine/b-3.png",
  ironore: "/mine/b-11.png",
  platinum: "/mine/a-9.png",
  copper: "/mine/a-16.png",
  diamonds: "/mine/b-3.png",
}

function formatTonnes(t: number | null | undefined) {
  if (!t) return "—"
  return `${t.toLocaleString("en-ZA").replace(/,/g, " ")} t/mo`
}

/** Obsidian & Ore mine card: commodity-tinted topographic header with the
 *  commodity name in heavy display type, spec data in mono, ore-glow on hover. */
export function MineCard({ mine }: { mine: Mine }) {
  const readiness = calculateIntlReadiness(mine)
  const cfg = mineralConfig(mine.mineral_types[0])
  const demo = isDemoMine(mine)
  const verified = mine.verification_tier !== "registered"
  const headerImg = (mine.mine_photos && mine.mine_photos[0]) || COMMODITY_IMG[cfg.key] || "/mine/a-9.png"

  return (
    <Link
      href={`/mines/${mine.id}`}
      className="ore-glow group block overflow-hidden rounded-2xl border border-white/10 bg-obsidian-2 text-white"
    >
      {/* Mine image header (real listing photo, else a commodity mining still) */}
      <div className="relative h-36 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={headerImg}
          alt=""
          aria-hidden
          className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian-2 via-obsidian-2/35 to-black/10" />
        <span className={cn("absolute inset-x-0 top-0 h-1", cfg.dot)} />
        <span className="font-mega absolute bottom-2 left-4 text-3xl text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
          {cfg.label}
        </span>

        {/* badges */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {demo && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/90 px-2 py-0.5 text-[11px] font-semibold text-amber-950">
              <FlaskConical className="size-3" /> Sample
            </span>
          )}
          {mine.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-semibold text-gold backdrop-blur">
              <Star className="size-3 fill-gold text-gold" /> Featured
            </span>
          )}
        </div>
        {mine.has_international_export && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-medium text-white/90 backdrop-blur">
            <Globe className="size-3" /> Exports
          </span>
        )}
      </div>

      {/* Body */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-lg font-semibold leading-tight text-white">{mine.name}</h3>
          <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-white/30 transition-colors group-hover:text-gold" />
        </div>
        <p className="mt-0.5 text-sm text-white/45">
          {[mine.mine_type ? mineTypeLabel(mine.mine_type) : null, mine.operator_name].filter(Boolean).join(" · ")}
        </p>

        <div className="mt-3 flex items-center gap-2">
          {verified ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
              <ShieldCheck className="size-3" /> {mine.verification_tier === "fully_verified" ? "Fully Verified" : "Verified"}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] text-white/40">Registered</span>
          )}
          <span className="flex items-center gap-0.5" title={`International readiness ${readiness}/5`}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className={cn("size-3", i < readiness ? "fill-gold text-gold" : "text-white/15")} />
            ))}
          </span>
        </div>

        {/* Spec data (mono) */}
        <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-3">
          <div>
            <dt className="text-[10px] uppercase tracking-wide text-white/40">Province</dt>
            <dd className="mt-0.5 flex items-center gap-1 text-xs font-medium text-white/90">
              <MapPin className="size-3 shrink-0 text-white/40" />
              <span className="truncate">{mine.province ?? "—"}</span>
            </dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase tracking-wide text-white/40">Production</dt>
            <dd className="mt-0.5 font-mono text-xs text-white/90">{formatTonnes(mine.monthly_production_tonnes)}</dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase tracking-wide text-white/40">Grade</dt>
            <dd className="mt-0.5 font-mono text-xs text-white/90">{mine.ore_grade ?? "—"}</dd>
          </div>
        </dl>
      </div>
    </Link>
  )
}

export default MineCard
