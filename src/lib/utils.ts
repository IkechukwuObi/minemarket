import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Mine } from "@/lib/types"

/** Merge Tailwind classes (clsx + tailwind-merge). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * A listing is a seeded demo (not a real operator submission) when it has no
 * owner. Real listings always carry the submitting operator's owner_id
 * (see createMine). Used to show a "Sample · Demo" badge pre-launch.
 */
export function isDemoMine(mine: Pick<Mine, "owner_id">): boolean {
  return !mine.owner_id
}

/**
 * Format a monetary amount as ZAR or USD.
 * Large amounts are shown without decimals; defaults to ZAR.
 */
export function formatCurrency(
  amount: number | null | undefined,
  currency: "ZAR" | "USD" = "ZAR"
): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return currency === "USD" ? "$0" : "R0"
  }
  const locale = currency === "USD" ? "en-US" : "en-ZA"
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount)
}

/** Format a date in SA style: DD Mon YYYY (e.g. "01 Jun 2026"). */
export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return ""
  const d = typeof date === "string" ? new Date(date) : date
  if (Number.isNaN(d.getTime())) return ""
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d)
}

/** Whole days elapsed since the given date (never negative). */
export function getDaysOpen(date: string | Date | null | undefined): number {
  if (!date) return 0
  const d = typeof date === "string" ? new Date(date) : date
  if (Number.isNaN(d.getTime())) return 0
  const diffMs = Date.now() - d.getTime()
  return Math.max(0, Math.floor(diffMs / 86_400_000))
}

/**
 * Tailwind colour token for a given mineral (per the brief).
 * Returns the bare colour token (e.g. "yellow-500"); compose with a prefix
 * like `bg-` / `text-` at the call site (use a safelist if done dynamically).
 */
export function getMineralColor(mineral: string | null | undefined): string {
  const key = (mineral ?? "").replace(/\s+/g, "").toLowerCase()
  const map: Record<string, string> = {
    gold: "yellow-500",
    chrome: "blue-600",
    platinum: "slate-400",
    manganese: "orange-500",
    coal: "gray-600",
    ironore: "red-700",
    diamonds: "cyan-400",
    diamond: "cyan-400",
    copper: "amber-700",
  }
  return map[key] ?? "slate-500"
}

/**
 * International readiness score (0–5). +1 for each signal that the operator
 * is set up to transact with international buyers.
 */
export function calculateIntlReadiness(mine: Partial<Mine>): number {
  let score = 0
  if (mine.has_international_export) score += 1
  if ((mine.preferred_shipping_terms?.length ?? 0) > 0) score += 1
  if (
    mine.invoice_currency?.some((c) => c === "USD" || c === "EUR")
  )
    score += 1
  if (mine.eia_status === "EIA Approved") score += 1
  if ((mine.iso_certifications?.length ?? 0) > 0) score += 1
  return score
}

/**
 * Listing strength score (0–100): a weighted measure of how complete and
 * credible a mine listing is. (Approximation of Section 6.3 of the project
 * brief — tune weights once that section is finalised.)
 */
export function calculateListingStrength(mine: Partial<Mine>): number {
  let score = 0

  // Core identity & description (20)
  if (mine.name) score += 4
  if (mine.operator_name) score += 4
  if ((mine.mineral_types?.length ?? 0) > 0) score += 4
  if (mine.province) score += 4
  if (mine.description && mine.description.length > 80) score += 4

  // Production detail (15)
  if (mine.monthly_production_tonnes) score += 7
  if (mine.ore_grade) score += 4
  if (mine.mine_type) score += 4

  // Compliance & certification (25)
  if (mine.dmpr_number) score += 5
  if (mine.dmpr_verified) score += 6
  if (mine.eia_status === "EIA Approved") score += 5
  if ((mine.iso_certifications?.length ?? 0) > 0) score += 5
  if (mine.bee_level) score += 4

  // Logistics & export (20)
  if (mine.nearest_port) score += 4
  if (mine.distance_to_port_km != null) score += 3
  if ((mine.transport_mode?.length ?? 0) > 0) score += 3
  if (mine.has_international_export) score += 5
  if ((mine.preferred_shipping_terms?.length ?? 0) > 0) score += 5

  // Media & pricing (10)
  if ((mine.mine_photos?.length ?? 0) > 0) score += 6
  if (mine.indicative_price_range_zar || mine.indicative_price_range_usd)
    score += 4

  // Verification tier bonus (10)
  if (mine.verification_tier === "fully_verified") score += 10
  else if (mine.verification_tier === "verified") score += 6

  return Math.min(100, score)
}

/** Per-unit indicative reference prices (ZAR). */
const INDICATIVE_PRICES_ZAR: Record<
  string,
  { price: number; unit: "kg" | "t" }
> = {
  gold: { price: 1_150_000, unit: "kg" },
  chrome: { price: 4_400, unit: "t" },
  coal: { price: 2_000, unit: "t" },
  manganese: { price: 2_850, unit: "t" },
  platinum: { price: 590_000, unit: "kg" },
  ironore: { price: 1_900, unit: "t" },
  copper: { price: 170_000, unit: "t" },
}

/**
 * Indicative monthly production value, formatted as a ZAR string.
 * Uses the primary mineral and `monthly_production_tonnes`. Returns "N/A"
 * when the mineral isn't priced or production isn't known.
 */
export function calculateIndicativeValue(mine: Partial<Mine>): string {
  const primary = mine.mineral_types?.[0]
  const tonnes = mine.monthly_production_tonnes
  if (!primary || !tonnes) return "N/A"

  const key = primary.replace(/\s+/g, "").toLowerCase()
  const ref = INDICATIVE_PRICES_ZAR[key]
  if (!ref) return "N/A"

  // For per-kg commodities (gold, platinum) `monthly_production_tonnes` is ORE
  // milled, not contained metal — so multiplying by a per-kg metal price is
  // meaningless. Quote those "On request" and only value bulk per-tonne commodities.
  if (ref.unit === "kg") return "On request"

  return formatCurrency(tonnes * ref.price, "ZAR")
}
