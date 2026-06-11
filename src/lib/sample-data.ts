import type { Mine } from "@/lib/types"

// ============================================================
// Sample data - lets pages render like the reference app before
// a live Supabase backend is wired in. Each record is a full, typed
// `Mine`, so swapping these arrays for `supabase.from('mines').select()`
// later requires no component changes.
// ============================================================

/** Build a complete Mine from a partial, filling sensible defaults. */
function makeMine(
  p: Partial<Mine> & Pick<Mine, "id" | "name" | "operator_name" | "mineral_types">
): Mine {
  return {
    owner_id: null,
    province: null,
    mine_type: null,
    description: null,
    monthly_production_tonnes: null,
    production_unit: "tonnes/month",
    ore_grade: null,
    indicative_price_range_zar: null,
    indicative_price_range_usd: null,
    dmpr_number: null,
    dmpr_verified: false,
    eia_status: "EIA Approved",
    water_use_licence: true,
    iso_certifications: ["ISO 9001"],
    bee_level: "Level 4",
    conflict_free_declaration: true,
    community_development_programme: true,
    nearest_port: null,
    distance_to_port_km: null,
    transport_mode: ["Road + Rail"],
    has_international_export: false,
    annual_export_volume_tonnes: null,
    preferred_shipping_terms: [],
    invoice_currency: ["ZAR"],
    international_enquiries_welcome: true,
    english_speaking_contact: true,
    other_languages: [],
    preferred_contact_method: "email",
    best_contact_hours_sast: "08:00-17:00 SAST",
    mine_photos: [],
    verification_tier: "registered",
    listing_tier: "free",
    featured: false,
    status: "approved",
    total_enquiries_received: 0,
    total_enquiries_responded: 0,
    created_at: "2026-05-01T08:00:00Z",
    updated_at: "2026-05-20T08:00:00Z",
    ...(p as Partial<Mine>),
  } as Mine
}

// NOTE: clearly-fictional demo listings. No real company, mine, or DMPR number
// is represented. owner_id stays null so the UI flags them as "Sample · Demo".
const DEMO = " (Demo listing — sample data for platform demonstration.)"
export const SAMPLE_MINES: Mine[] = [
  makeMine({
    id: "northcape-gold", name: "Northcape Gold Mine", operator_name: "Sentinel Mining (Pty) Ltd", mineral_types: ["Gold"],
    province: "Gauteng", mine_type: "underground", monthly_production_tonnes: 180000, ore_grade: "8.2 g/t Au",
    description: "Deep-level gold operation with established refining channels." + DEMO,
    featured: true, listing_tier: "premium",
    has_international_export: true, preferred_shipping_terms: ["FOB", "CIF"], invoice_currency: ["ZAR", "USD"],
    nearest_port: "Durban", distance_to_port_km: 600,
    iso_certifications: ["ISO 9001", "LBMA (gold)"], annual_export_volume_tonnes: 2_000_000,
  }),
  makeMine({
    id: "lodestone-diamonds", name: "Lodestone Diamonds Mine", operator_name: "Limpopo Resources Holdings", mineral_types: ["Diamonds"],
    province: "Limpopo", mine_type: "underground", monthly_production_tonnes: 250000, ore_grade: "40 cpht",
    description: "Kimberlite diamond operation under certificate-driven trade." + DEMO,
    featured: true, listing_tier: "premium",
    has_international_export: true, preferred_shipping_terms: ["FOB"], invoice_currency: ["USD", "EUR"],
    nearest_port: "Durban", distance_to_port_km: 720,
  }),
  makeMine({
    id: "eastfields-platinum", name: "Eastfields Platinum Mine", operator_name: "Drakensberg Mining Co", mineral_types: ["Platinum"],
    province: "Limpopo", mine_type: "open_cast", monthly_production_tonnes: 350000, ore_grade: "3.2 g/t PGM",
    description: "Platinum-group-metals operation in the Bushveld Complex." + DEMO,
    featured: true, listing_tier: "premium",
    has_international_export: true, preferred_shipping_terms: ["FOB", "CIF", "CFR"], invoice_currency: ["USD", "EUR"],
    nearest_port: "Richards Bay", distance_to_port_km: 650,
  }),
  makeMine({
    id: "highveld-manganese", name: "Highveld Manganese Mine", operator_name: "Waterberg Coal Partners", mineral_types: ["Manganese"],
    province: "Northern Cape", mine_type: "open_cast", monthly_production_tonnes: 700000, ore_grade: "38% Mn",
    description: "Manganese ore operation in the Kalahari manganese field." + DEMO,
    has_international_export: true, preferred_shipping_terms: ["FOB", "CIF"], invoice_currency: ["USD"],
    nearest_port: "Port Elizabeth", distance_to_port_km: 900,
  }),
  makeMine({
    id: "beacon-chrome", name: "Beacon Chrome Mine", operator_name: "Bushveld Mining Group", mineral_types: ["Chrome"],
    province: "Limpopo", mine_type: "open_cast", monthly_production_tonnes: 250000, ore_grade: "42% Cr2O3",
    description: "Metallurgical-grade chrome operation in the Bushveld Complex." + DEMO,
    has_international_export: true, preferred_shipping_terms: ["FOB"], invoice_currency: ["USD"],
    nearest_port: "Richards Bay", distance_to_port_km: 480,
  }),
  makeMine({
    id: "silverstream-copper", name: "Silverstream Copper Mine", operator_name: "Karoo Mineral Resources", mineral_types: ["Copper"],
    province: "Northern Cape", mine_type: "underground", monthly_production_tonnes: 90000, ore_grade: "1.7% Cu",
    description: "Copper operation supplying concentrate and cathode." + DEMO,
    has_international_export: false,
  }),
  makeMine({
    id: "ridgeline-iron-ore", name: "Ridgeline Iron Ore Mine", operator_name: "Cape Metals (Pty) Ltd", mineral_types: ["Iron Ore"],
    province: "Northern Cape", mine_type: "open_cast", monthly_production_tonnes: 800000, ore_grade: "61% Fe",
    description: "High-grade haematite iron ore operation." + DEMO,
    has_international_export: true, preferred_shipping_terms: ["CIF", "FOB"], invoice_currency: ["USD"],
    nearest_port: "Saldanha Bay", distance_to_port_km: 1100,
  }),
  makeMine({
    id: "citadel-coal", name: "Citadel Coal Mine", operator_name: "Aurora Minerals Group", mineral_types: ["Coal"],
    province: "Mpumalanga", mine_type: "open_cast", monthly_production_tonnes: 900000, ore_grade: "Thermal coal export grade",
    description: "Thermal coal operation producing export-grade product via Richards Bay." + DEMO,
    has_international_export: true, preferred_shipping_terms: ["FOB"], invoice_currency: ["USD"],
    nearest_port: "Richards Bay", distance_to_port_km: 420,
  }),
  makeMine({
    id: "magalies-gold", name: "Magalies Gold Mine", operator_name: "Highveld Minerals (Pty) Ltd", mineral_types: ["Gold"],
    province: "Gauteng", mine_type: "underground", monthly_production_tonnes: 160000, ore_grade: "6.1 g/t Au",
    description: "Deep-level gold operation with established refining channels." + DEMO,
    has_international_export: true, preferred_shipping_terms: ["FOB"], invoice_currency: ["USD"],
    nearest_port: "Durban", distance_to_port_km: 610,
    iso_certifications: ["ISO 9001", "LBMA (gold)"],
  }),
  makeMine({
    id: "ironstone-coal", name: "Ironstone Coal Mine", operator_name: "Magaliesberg Mining Co", mineral_types: ["Coal"],
    province: "Limpopo", mine_type: "open_cast", monthly_production_tonnes: 1200000, ore_grade: "Semi-soft coking coal",
    description: "Metallurgical coal operation in the Waterberg coalfield." + DEMO,
    has_international_export: true, preferred_shipping_terms: ["FOB", "CIF"], invoice_currency: ["USD", "EUR"],
    nearest_port: "Richards Bay", distance_to_port_km: 700,
  }),
]

export function getSampleMine(id: string): Mine | undefined {
  return SAMPLE_MINES.find((m) => m.id === id)
}

/** Homepage trust/positioning stats — launch-honest framing (no fabricated counts). */
export const PLATFORM_STATS = [
  { label: "Founding Mines", value: "Onboarding" },
  { label: "Listing commission", value: "0%" },
  { label: "Provinces covered", value: "9" },
  { label: "Minerals", value: "All SA" },
]

/** Deal Desk pipeline stages (subset of DealDeskStatusEnum used as a funnel). */
export type DealDeskStage =
  | "pending"
  | "operator_called"
  | "buyer_updated"
  | "intro_scheduled"
  | "connected"
  | "not_interested"
  | "no_response"

/** Sample buyer enquiries (leads) for the Admin panel & Deal Desk. */
export type SampleEnquiry = {
  id: string
  buyer_name: string
  buyer_company: string
  mineral: string
  volume: number
  country: string
  mine_name: string
  status: "unread" | "read" | "responded"
  deal_desk_status: DealDeskStage
  enquired_at: string
}

export const SAMPLE_ENQUIRIES: SampleEnquiry[] = [
  { id: "e1", buyer_name: "Lena Fischer", buyer_company: "Helvetia Metals AG", mineral: "Copper", volume: 1000, country: "Switzerland", mine_name: "Silverstream Copper Mine", status: "unread", deal_desk_status: "pending", enquired_at: "2026-05-28T09:00:00Z" },
  { id: "e2", buyer_name: "Rajesh Nair", buyer_company: "Bharat Alloys Ltd", mineral: "Manganese", volume: 898, country: "India", mine_name: "Highveld Manganese Mine", status: "read", deal_desk_status: "operator_called", enquired_at: "2026-05-27T11:30:00Z" },
  { id: "e3", buyer_name: "Thabo Mokoena", buyer_company: "Gauteng Refiners", mineral: "Gold", volume: 500, country: "South Africa", mine_name: "Magalies Gold Mine", status: "responded", deal_desk_status: "connected", enquired_at: "2026-05-25T08:15:00Z" },
  { id: "e4", buyer_name: "Wei Chen", buyer_company: "Sino Steel Trading", mineral: "Iron Ore", volume: 900, country: "China", mine_name: "Ridgeline Iron Ore Mine", status: "read", deal_desk_status: "buyer_updated", enquired_at: "2026-05-29T14:20:00Z" },
  { id: "e5", buyer_name: "Omar Haddad", buyer_company: "Gulf Bullion DMCC", mineral: "Gold", volume: 9000, country: "United Arab Emirates", mine_name: "Northcape Gold Mine", status: "read", deal_desk_status: "no_response", enquired_at: "2026-05-24T16:45:00Z" },
  { id: "e6", buyer_name: "Sofia Almeida", buyer_company: "Iberia Carbon SA", mineral: "Coal", volume: 4000, country: "Portugal", mine_name: "Citadel Coal Mine", status: "unread", deal_desk_status: "intro_scheduled", enquired_at: "2026-05-30T07:05:00Z" },
  { id: "e7", buyer_name: "Karl Brandt", buyer_company: "Rhein Stahl GmbH", mineral: "Chrome", volume: 6000, country: "Germany", mine_name: "Beacon Chrome Mine", status: "unread", deal_desk_status: "pending", enquired_at: "2026-05-31T10:10:00Z" },
  { id: "e8", buyer_name: "Aisha Khan", buyer_company: "Karachi Metals", mineral: "Platinum", volume: 300, country: "Pakistan", mine_name: "Eastfields Platinum Mine", status: "responded", deal_desk_status: "connected", enquired_at: "2026-05-22T13:00:00Z" },
]

/** Anonymised "buyer needs" feed shown on Home + Market Pulse. */
export const BUYER_NEEDS = [
  { commodity: "Gold", tonnes: 9000, country: "South Africa" },
  { commodity: "Copper", tonnes: 1000, country: "Switzerland" },
  { commodity: "Iron Ore", tonnes: 900, country: "China" },
  { commodity: "Gold", tonnes: 500, country: "United Arab Emirates" },
  { commodity: "Manganese", tonnes: 898, country: "India" },
]
