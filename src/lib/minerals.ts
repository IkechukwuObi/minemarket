// Mineral display config (label + STATIC Tailwind colour classes so they
// survive purging). Keyed by canonical lower-case, space-stripped name.
// Colour intent mirrors getMineralColor() in utils.ts.

export type MineralConfig = {
  key: string
  label: string
  /** chip / badge classes (bg + text + border) */
  chip: string
  /** accent text colour */
  text: string
  /** solid colour swatch (used as the commodity colour key) */
  dot: string
}

// Commodity colour key — each mineral gets a consistent brand colour used as a
// small swatch + tinted chip across the app (no emojis; reads like a trading UI).
export const MINERALS: MineralConfig[] = [
  { key: "gold", label: "Gold", chip: "bg-yellow-50 text-yellow-700 border-yellow-200", text: "text-yellow-600", dot: "bg-yellow-500" },
  { key: "platinum", label: "Platinum", chip: "bg-slate-100 text-slate-700 border-slate-300", text: "text-slate-500", dot: "bg-slate-400" },
  { key: "chrome", label: "Chrome", chip: "bg-blue-50 text-blue-700 border-blue-200", text: "text-blue-600", dot: "bg-blue-600" },
  { key: "manganese", label: "Manganese", chip: "bg-orange-50 text-orange-700 border-orange-200", text: "text-orange-600", dot: "bg-orange-500" },
  { key: "coal", label: "Coal", chip: "bg-gray-100 text-gray-700 border-gray-300", text: "text-gray-600", dot: "bg-gray-600" },
  { key: "ironore", label: "Iron Ore", chip: "bg-red-50 text-red-700 border-red-200", text: "text-red-700", dot: "bg-red-700" },
  { key: "diamonds", label: "Diamonds", chip: "bg-cyan-50 text-cyan-700 border-cyan-200", text: "text-cyan-600", dot: "bg-cyan-400" },
  { key: "copper", label: "Copper", chip: "bg-amber-50 text-amber-800 border-amber-200", text: "text-amber-700", dot: "bg-amber-700" },
]

const NORM = (m: string) => m.replace(/\s+/g, "").toLowerCase()

const BY_KEY = new Map(MINERALS.map((m) => [m.key, m]))

/** Look up the display config for any mineral name (handles "Iron Ore", "Diamond", etc.). */
export function mineralConfig(mineral: string | null | undefined): MineralConfig {
  const k = NORM(mineral ?? "")
  return (
    BY_KEY.get(k) ??
    BY_KEY.get(k.replace(/s$/, "")) ??
    BY_KEY.get(`${k}s`) ?? {
      key: k || "other",
      label: mineral || "Other",
      chip: "bg-slate-100 text-slate-700 border-slate-200",
      text: "text-slate-600",
      dot: "bg-slate-500",
    }
  )
}

/** All SA provinces (for filters / forms). */
export const PROVINCES = [
  "Eastern Cape",
  "Free State",
  "Gauteng",
  "KwaZulu-Natal",
  "Limpopo",
  "Mpumalanga",
  "Northern Cape",
  "North West",
  "Western Cape",
] as const

/**
 * Mine types — value is the DB enum (MineTypeEnum, source of truth from the
 * migrations); label is the display string used in UI/forms.
 */
export const MINE_TYPES = [
  { value: "open_cast", label: "Open Cast" },
  { value: "underground", label: "Underground" },
  { value: "alluvial", label: "Alluvial" },
  { value: "artisanal", label: "Artisanal" },
  { value: "other", label: "Other" },
] as const

export function mineTypeLabel(v: string | null | undefined): string {
  return MINE_TYPES.find((t) => t.value === v)?.label ?? (v ?? "—")
}

/** SA export ports. */
export const PORTS = [
  "Richards Bay",
  "Durban",
  "Cape Town",
  "Port Elizabeth",
  "Saldanha Bay",
  "East London",
] as const

export const SHIPPING_TERMS = ["FOB", "CIF", "CFR", "EXW", "DAP"] as const
export const CURRENCIES = ["ZAR", "USD", "EUR"] as const
export const TRANSPORT_MODES = ["Road (truck)", "Rail", "Road + Rail"] as const

/** Certifications a buyer can request / a mine can hold. */
export const CERTIFICATIONS = [
  "ISO 9001",
  "LBMA (gold)",
  "Conflict-Free Declaration",
  "EIA approved",
  "BEE certified",
] as const
