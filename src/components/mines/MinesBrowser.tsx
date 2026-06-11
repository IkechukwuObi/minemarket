"use client"

import { useMemo, useState } from "react"
import { Globe } from "lucide-react"

import type { Mine } from "@/lib/types"
import { calculateIntlReadiness, cn } from "@/lib/utils"
import { PROVINCES, MINE_TYPES, MINERALS, CURRENCIES } from "@/lib/minerals"
import { MineCard } from "@/components/mines/MineCard"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const ALL = "all"

export function MinesBrowser({
  mines,
  initialMineral,
}: {
  mines: Mine[]
  initialMineral?: string
}) {
  const [province, setProvince] = useState(ALL)
  const [mineral, setMineral] = useState(initialMineral ?? ALL)
  const [mineType, setMineType] = useState(ALL)
  const [currency, setCurrency] = useState(ALL)
  const [readiness, setReadiness] = useState(ALL)
  const [exportsOnly, setExportsOnly] = useState(false)

  const filtered = useMemo(() => {
    return mines.filter((m) => {
      if (province !== ALL && m.province !== province) return false
      if (mineral !== ALL && !m.mineral_types.some((x) => x.toLowerCase() === mineral.toLowerCase())) return false
      if (mineType !== ALL && m.mine_type !== mineType) return false
      if (currency !== ALL && !m.invoice_currency.includes(currency)) return false
      if (exportsOnly && !m.has_international_export) return false
      if (readiness !== ALL && calculateIntlReadiness(m) < Number(readiness)) return false
      return true
    })
  }, [mines, province, mineral, mineType, currency, readiness, exportsOnly])

  const triggerCls = "h-9 w-full border-white/15 bg-white/5 text-white sm:w-44"

  return (
    <div>
      {/* Filters */}
      <div className="glass-dark flex flex-wrap items-center gap-3 rounded-xl border border-white/10 p-4">
        <Select value={province} onValueChange={setProvince}>
          <SelectTrigger className={triggerCls}><SelectValue placeholder="Province" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All Provinces</SelectItem>
            {PROVINCES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
          </SelectContent>
        </Select>

        <Select value={mineral} onValueChange={setMineral}>
          <SelectTrigger className={triggerCls}><SelectValue placeholder="Mineral Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All Minerals</SelectItem>
            {MINERALS.map((m) => (
              <SelectItem key={m.key} value={m.label}>
                <span className="inline-flex items-center gap-2">
                  <span className={cn("size-2 rounded-[2px]", m.dot)} />
                  {m.label}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={mineType} onValueChange={setMineType}>
          <SelectTrigger className={triggerCls}><SelectValue placeholder="Mine Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All Mine Types</SelectItem>
            {MINE_TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
          </SelectContent>
        </Select>

        <Select value={currency} onValueChange={setCurrency}>
          <SelectTrigger className={triggerCls}><SelectValue placeholder="Preferred Currency" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Any Currency</SelectItem>
            {CURRENCIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>

        <Select value={readiness} onValueChange={setReadiness}>
          <SelectTrigger className={triggerCls}><SelectValue placeholder="Intl. Readiness" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Any Readiness</SelectItem>
            <SelectItem value="3">3+ stars</SelectItem>
            <SelectItem value="4">4+ stars</SelectItem>
            <SelectItem value="5">5 stars only</SelectItem>
          </SelectContent>
        </Select>

        <button
          type="button"
          onClick={() => setExportsOnly((v) => !v)}
          aria-pressed={exportsOnly}
          className={cn(
            "inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-sm font-medium transition-colors",
            exportsOnly
              ? "border-gold bg-gold text-navy"
              : "border-white/15 bg-white/5 text-white/70 hover:border-gold"
          )}
        >
          <Globe className="size-4" /> Exports Internationally
        </button>
      </div>

      <p className="mt-4 text-sm text-white/55">
        <span className="font-semibold text-gold">{filtered.length}</span> mine{" "}
        {filtered.length === 1 ? "listing" : "listings"}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-white/15 p-12 text-center text-white/55">
          No mines match your filters. Try widening your search.
        </div>
      ) : (
        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((m) => <MineCard key={m.id} mine={m} />)}
        </div>
      )}
    </div>
  )
}

export default MinesBrowser
