// ============================================================
// Programmatic SEO — landing-page engine.
//
// Generates the catalogue of indexable "[commodity] suppliers in [province]"
// pages (and commodity hubs) that capture buyer search intent nobody in the SA
// market currently owns. Pure config + helpers (no server deps) so it can be
// imported by pages, the sitemap, and the footer alike.
//
// URL shape:
//   /suppliers                         -> hub (all commodities)
//   /suppliers/[commodity]             -> commodity hub (all provinces)
//   /suppliers/[commodity]/[province]  -> commodity x province (highest intent)
// ============================================================

import { mineralConfig, PROVINCES, PORTS } from "@/lib/minerals"
import type { Mine } from "@/lib/types"

export type SeoCommodity = {
  /** URL slug, e.g. "iron-ore" */
  slug: string
  /** Canonical mineralConfig key, e.g. "ironore" — used to match Mine.mineral_types */
  mineralKey: string
  /** Display label, e.g. "Iron Ore" */
  label: string
  /** SEO product noun, e.g. "Iron Ore" / "Chrome Ore" */
  product: string
  /** Indicative pricing unit shown in copy */
  unit: string
  /** One-line, page-unique description (avoids thin content) */
  blurb: string
  /** Typical grade language for context copy */
  grade: string
}

// Order roughly by SA export significance.
export const COMMODITIES: SeoCommodity[] = [
  {
    slug: "chrome",
    mineralKey: "chrome",
    label: "Chrome",
    product: "Chrome Ore",
    unit: "per tonne",
    grade: "40–46% Cr2O3",
    blurb:
      "South Africa holds the world's largest chrome reserves, concentrated along the Bushveld Complex. Chrome ore and concentrate feed the ferrochrome and stainless-steel value chains, with strong export demand into China and Europe.",
  },
  {
    slug: "manganese",
    mineralKey: "manganese",
    label: "Manganese",
    product: "Manganese Ore",
    unit: "per dmtu",
    grade: "36–48% Mn",
    blurb:
      "The Kalahari Manganese Field in the Northern Cape is the largest land-based manganese resource on earth. SA manganese ore is a critical steel-alloying input shipped largely through Coega and Port Elizabeth.",
  },
  {
    slug: "coal",
    mineralKey: "coal",
    label: "Coal",
    product: "Coal",
    unit: "per tonne",
    grade: "RB1–RB3, 4 800–6 000 kcal/kg",
    blurb:
      "Thermal and metallurgical coal from the Mpumalanga and Waterberg coalfields supplies both domestic power and the seaborne export market via Richards Bay Coal Terminal.",
  },
  {
    slug: "iron-ore",
    mineralKey: "ironore",
    label: "Iron Ore",
    product: "Iron Ore",
    unit: "per tonne",
    grade: "60–65% Fe",
    blurb:
      "High-grade haematite from the Northern Cape (Sishen, Kolomela) moves on the dedicated ore line to Saldanha Bay for export, making SA a reliable seaborne iron-ore supplier.",
  },
  {
    slug: "gold",
    mineralKey: "gold",
    label: "Gold",
    product: "Gold",
    unit: "per kg",
    grade: "doré / refined bars",
    blurb:
      "From the deep Witwatersrand basin to smaller alluvial and tailings operations, SA gold remains a globally traded store of value with established refining and LBMA channels.",
  },
  {
    slug: "platinum",
    mineralKey: "platinum",
    label: "Platinum (PGMs)",
    product: "Platinum Group Metals",
    unit: "per oz",
    grade: "4E / 6E concentrate",
    blurb:
      "The Bushveld Complex hosts roughly 80% of global platinum-group-metal reserves. PGMs are essential to autocatalysts, hydrogen electrolysers and industrial catalysis.",
  },
  {
    slug: "copper",
    mineralKey: "copper",
    label: "Copper",
    product: "Copper",
    unit: "per tonne",
    grade: "cathode / concentrate",
    blurb:
      "Copper from the Northern Cape and cross-border feed is central to electrification and the global energy transition, with demand outpacing new supply.",
  },
  {
    slug: "diamonds",
    mineralKey: "diamonds",
    label: "Diamonds",
    product: "Rough Diamonds",
    unit: "per carat",
    grade: "rough, assorted",
    blurb:
      "South Africa's kimberlite and alluvial diamond operations feed a tightly regulated, certificate-driven rough-diamond trade.",
  },
]

// Province-specific logistics context so each page carries unique, useful copy.
export const PROVINCE_LOGISTICS: Record<string, { port: string; note: string }> = {
  "Eastern Cape": { port: "Port Elizabeth / Coega", note: "served by the Coega (Ngqura) deep-water port and the manganese export line." },
  "Free State": { port: "Durban", note: "rail and road links connect Free State operations to the Durban export corridor." },
  "Gauteng": { port: "Durban", note: "the industrial heartland, hubbed to Durban and City Deep for processing and onward export." },
  "KwaZulu-Natal": { port: "Richards Bay / Durban", note: "home to Richards Bay and Durban, SA's two largest bulk-export ports." },
  "Limpopo": { port: "Durban / Maputo", note: "Bushveld and Waterberg output routes to Durban and the Maputo corridor." },
  "Mpumalanga": { port: "Richards Bay", note: "the coalfields connect to Richards Bay Coal Terminal by dedicated rail." },
  "Northern Cape": { port: "Saldanha Bay / Coega", note: "iron ore rails to Saldanha Bay and manganese to the Eastern Cape ports." },
  "North West": { port: "Durban", note: "the platinum and chrome belt, trucked and railed to Durban for export." },
  "Western Cape": { port: "Cape Town / Saldanha Bay", note: "served by Cape Town and the bulk terminal at Saldanha Bay." },
}

// ---- slug helpers ----
export const slugify = (s: string) =>
  s.toLowerCase().replace(/[()]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

export const PROVINCE_SLUGS = PROVINCES.map((p) => ({ name: p, slug: slugify(p) }))
export const PORT_SLUGS = PORTS.map((p) => ({ name: p, slug: slugify(p) }))

export function commodityBySlug(slug: string): SeoCommodity | undefined {
  return COMMODITIES.find((c) => c.slug === slug)
}
export function provinceBySlug(slug: string): string | undefined {
  return PROVINCE_SLUGS.find((p) => p.slug === slug)?.name
}

// ---- mine matching ----
export function mineMatchesCommodity(mine: Mine, mineralKey: string): boolean {
  return (mine.mineral_types ?? []).some((m) => mineralConfig(m).key === mineralKey)
}
export function minesForCommodity(mines: Mine[], mineralKey: string): Mine[] {
  return mines.filter((m) => mineMatchesCommodity(m, mineralKey))
}
export function minesForCommodityProvince(mines: Mine[], mineralKey: string, province: string): Mine[] {
  return minesForCommodity(mines, mineralKey).filter((m) => m.province === province)
}

// ---- content generators ----
export function supplierTitle(c: SeoCommodity, province?: string): string {
  return province
    ? `${c.product} Suppliers in ${province}, South Africa | OreDesk`
    : `Verified ${c.product} Suppliers in South Africa | OreDesk`
}

export function supplierDescription(c: SeoCommodity, province?: string): string {
  const where = province ? `${province}, South Africa` : "South Africa"
  return `Find verified ${c.product.toLowerCase()} suppliers and mine operators in ${where}. Browse screened listings, request quotes, and source ${c.label.toLowerCase()} directly through OreDesk's verified B2B mining marketplace.`
}

export function supplierH1(c: SeoCommodity, province?: string): string {
  return province
    ? `Verified ${c.product} Suppliers in ${province}`
    : `Verified ${c.product} Suppliers in South Africa`
}

export function supplierIntro(c: SeoCommodity, province?: string): string {
  if (province) {
    const log = PROVINCE_LOGISTICS[province]
    const logistics = log ? ` For export buyers, ${province} is ${log.note}` : ""
    return `${c.blurb} ${province} is one of South Africa's mining provinces producing ${c.label.toLowerCase()}.${logistics} Every operator below is verified by OreDesk before listing, so buyers can source ${c.product.toLowerCase()} (${c.grade}) with confidence.`
  }
  return `${c.blurb} OreDesk connects buyers with verified ${c.product.toLowerCase()} suppliers across South Africa's mining provinces. Indicative pricing is quoted ${c.unit}; typical grades run ${c.grade}. Every listed operator is verified before it appears here.`
}

export function supplierFaq(c: SeoCommodity, province?: string): { q: string; a: string }[] {
  const where = province ? `${province}` : "South Africa"
  return [
    {
      q: `How do I buy ${c.product.toLowerCase()} from ${where}?`,
      a: `Browse the verified ${c.label.toLowerCase()} listings on this page, open a listing, and submit an enquiry. OreDesk routes your enquiry to the operator and helps coordinate verification, sampling and logistics.`,
    },
    {
      q: `Are these ${c.label.toLowerCase()} suppliers verified?`,
      a: `Yes. OreDesk verifies operators (including mining-right and compliance checks) before a listing is published, which reduces the scam and time-waster risk common in informal mineral trading.`,
    },
    {
      q: `What grade and pricing should I expect for ${c.product.toLowerCase()}?`,
      a: `Typical grades run ${c.grade}, with indicative pricing quoted ${c.unit}. Exact specifications and pricing are confirmed directly with each operator and against current market benchmarks shown on OreDesk's Market Pulse.`,
    },
    {
      q: `I operate a ${c.label.toLowerCase()} mine — how do I list?`,
      a: `List your operation on OreDesk and join the Founding Mines programme for a free trial. Your verified listing is then promoted to buyers searching for ${c.product.toLowerCase()} in ${where}.`,
    },
  ]
}

// ---- sitemap enumeration ----
export function allSupplierPaths(): string[] {
  const paths = ["/suppliers"]
  for (const c of COMMODITIES) {
    paths.push(`/suppliers/${c.slug}`)
    for (const p of PROVINCE_SLUGS) {
      paths.push(`/suppliers/${c.slug}/${p.slug}`)
    }
  }
  return paths
}
