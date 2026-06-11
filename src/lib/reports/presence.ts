// ============================================================
// Digital-Presence Report — the data-backed reach summary per listing.
//
// Turns a mine + its enquiries into the numbers we put in front of operators:
// how much verified buyer demand the listing attracts, from where, and how
// strong the listing is. Pure functions (no server deps) so it is testable and
// importable anywhere.
// ============================================================

import type { Mine } from "@/lib/types"
import { calculateListingStrength, calculateIntlReadiness } from "@/lib/utils"

/** Minimal enquiry row needed for presence reporting (selected in data.ts). */
export type MineEnquiryRow = {
  mine_id: string
  buyer_country: string
  monthly_volume_needed: number | null
  mineral_interest: string | null
  status: string
  enquired_at: string
}

export type PresenceReport = {
  mineId: string
  mineName: string
  enquiriesReceived: number
  responded: number
  responseRate: number
  buyerCountries: string[]
  countriesCount: number
  internationalShare: number
  totalMonthlyVolumeDemanded: number
  topCommodityInterest: string | null
  listingStrength: number
  intlReadiness: number
  recent: { country: string; volume: number | null; mineral: string | null; at: string }[]
}

export function buildPresenceReport(mine: Mine, enquiries: MineEnquiryRow[]): PresenceReport {
  const forMine = enquiries.filter((e) => e.mine_id === mine.id)
  const countries = [...new Set(forMine.map((e) => e.buyer_country).filter(Boolean))]
  const intl = forMine.filter((e) => e.buyer_country && e.buyer_country !== "South Africa").length
  const volume = forMine.reduce((sum, e) => sum + (e.monthly_volume_needed ?? 0), 0)
  const responded = forMine.filter((e) => e.status === "responded").length

  const mineralCount = new Map<string, number>()
  for (const e of forMine) {
    if (e.mineral_interest) mineralCount.set(e.mineral_interest, (mineralCount.get(e.mineral_interest) ?? 0) + 1)
  }
  const topCommodityInterest =
    [...mineralCount.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? mine.mineral_types[0] ?? null

  const recent = [...forMine]
    .sort((a, b) => (b.enquired_at ?? "").localeCompare(a.enquired_at ?? ""))
    .slice(0, 5)
    .map((e) => ({ country: e.buyer_country, volume: e.monthly_volume_needed, mineral: e.mineral_interest, at: e.enquired_at }))

  return {
    mineId: mine.id,
    mineName: mine.name,
    enquiriesReceived: forMine.length,
    responded,
    responseRate: forMine.length ? Math.round((responded / forMine.length) * 100) : 0,
    buyerCountries: countries,
    countriesCount: countries.length,
    internationalShare: forMine.length ? Math.round((intl / forMine.length) * 100) : 0,
    totalMonthlyVolumeDemanded: volume,
    topCommodityInterest,
    listingStrength: calculateListingStrength(mine),
    intlReadiness: calculateIntlReadiness(mine),
    recent,
  }
}
