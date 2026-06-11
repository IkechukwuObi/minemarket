// ============================================================
// Data access layer.
//
// Every function tries Supabase when it's properly configured, and otherwise
// falls back to the sample data so the app keeps rendering during development
// (placeholder env). The moment real keys land in .env.local, these switch to
// live data with no component changes.
//
// Server-only: uses the cookie-based server client. Call from Server
// Components, Route Handlers, or Server Actions.
// ============================================================

import "server-only"

import type { Mine, Tender } from "@/lib/types"
import type { MineEnquiryRow } from "@/lib/reports/presence"
import { createClient } from "@/lib/supabase/server"
import {
  SAMPLE_MINES,
  getSampleMine,
  SAMPLE_ENQUIRIES,
  type SampleEnquiry,
  type DealDeskStage,
} from "@/lib/sample-data"

/** True when NEXT_PUBLIC_SUPABASE_URL points at a real project (not the placeholder). */
export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  return Boolean(
    url &&
      key &&
      url.startsWith("http") &&
      !url.includes("your-project-id") &&
      !key.includes("your-anon-key")
  )
}

/** Current signed-in user's email + role, read server-side from the auth cookie. */
export async function getCurrentUser(): Promise<{ email: string | null; userType: string | null } | null> {
  if (!isSupabaseConfigured()) return null
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null
    const { data: profile } = await supabase
      .from("users_profile")
      .select("user_type")
      .eq("id", user.id)
      .single()
    return { email: user.email ?? null, userType: profile?.user_type ?? null }
  } catch {
    return null
  }
}

export async function getMines(): Promise<Mine[]> {
  if (!isSupabaseConfigured()) return SAMPLE_MINES
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("mines")
      .select("*")
      .eq("status", "approved")
      .order("featured", { ascending: false })
    if (error || !data) return SAMPLE_MINES
    return data as Mine[]
  } catch {
    return SAMPLE_MINES
  }
}

/** All mines regardless of status — for the admin panel (RLS returns all to admins). */
export async function getAllMines(): Promise<Mine[]> {
  if (!isSupabaseConfigured()) return SAMPLE_MINES
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("mines")
      .select("*")
      .order("created_at", { ascending: false })
    if (error || !data) return SAMPLE_MINES
    return data as Mine[]
  } catch {
    return SAMPLE_MINES
  }
}

/** Open / closing-soon tenders for the public Tender Board. */
export async function getTenders(): Promise<Tender[]> {
  if (!isSupabaseConfigured()) return []
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("tenders")
      .select("*")
      .in("status", ["open", "closing_soon"])
      .order("created_at", { ascending: false })
    if (error || !data) return []
    return data as Tender[]
  } catch {
    return []
  }
}

/** The signed-in operator's own listings (any status). */
export async function getMyMines(): Promise<Mine[]> {
  if (!isSupabaseConfigured()) return SAMPLE_MINES.slice(0, 3)
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return []
    const { data, error } = await supabase
      .from("mines")
      .select("*")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false })
    if (error || !data) return []
    return data as Mine[]
  } catch {
    return []
  }
}

export async function getMine(id: string): Promise<Mine | null> {
  if (!isSupabaseConfigured()) return getSampleMine(id) ?? null
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.from("mines").select("*").eq("id", id).single()
    if (error || !data) return getSampleMine(id) ?? null
    return data as Mine
  } catch {
    return getSampleMine(id) ?? null
  }
}

/** Returns enquiries as the lead-view shape used by the Admin panel + Deal Desk. */
export async function getEnquiries(): Promise<SampleEnquiry[]> {
  if (!isSupabaseConfigured()) return SAMPLE_ENQUIRIES
  try {
    const supabase = await createClient()
    const [{ data: enquiries }, { data: mines }] = await Promise.all([
      supabase.from("enquiries").select("*").order("enquired_at", { ascending: false }),
      supabase.from("mines").select("id, name"),
    ])
    if (!enquiries) return SAMPLE_ENQUIRIES
    const mineName = new Map((mines ?? []).map((m) => [m.id, m.name]))
    return enquiries.map((e) => ({
      id: e.id,
      buyer_name: e.buyer_name,
      buyer_company: e.buyer_company ?? "—",
      mineral: e.mineral_interest ?? "—",
      volume: e.monthly_volume_needed ?? 0,
      country: e.buyer_country,
      mine_name: (e.mine_id ? mineName.get(e.mine_id) : undefined) ?? "—",
      status: e.status,
      deal_desk_status: e.deal_desk_status as DealDeskStage,
      enquired_at: e.enquired_at,
    }))
  } catch {
    return SAMPLE_ENQUIRIES
  }
}

/** Raw enquiry rows for a set of mines — used by the Digital-Presence Report.
 *  Uses the user-scoped client so RLS limits operators to their own mines. */
export async function getEnquiriesByMineIds(mineIds: string[]): Promise<MineEnquiryRow[]> {
  if (mineIds.length === 0 || !isSupabaseConfigured()) return []
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("enquiries")
      .select("mine_id, buyer_country, monthly_volume_needed, mineral_interest, status, enquired_at")
      .in("mine_id", mineIds)
    if (error || !data) return []
    return data as MineEnquiryRow[]
  } catch {
    return []
  }
}

/** Real-vs-demo activity counts for the admin overview.
 *  Real enquiry = has a buyer_id (came from an authenticated buyer).
 *  Demo enquiry = buyer_id null (seeded sample data).
 *  Real outreach = an outreach_message was actually sent.
 *  Admin-gated page, so the cookie client is an admin session (RLS returns all). */
export type ActivityStats = {
  configured: boolean
  enquiriesReal: number
  enquiriesDemo: number
  emailsSent: number
  prospectsTotal: number
  prospectsContacted: number
}

export async function getActivityStats(): Promise<ActivityStats> {
  const empty: ActivityStats = {
    configured: false,
    enquiriesReal: 0,
    enquiriesDemo: 0,
    emailsSent: 0,
    prospectsTotal: 0,
    prospectsContacted: 0,
  }
  if (!isSupabaseConfigured()) return empty
  try {
    const supabase = await createClient()
    const opts = { head: true, count: "exact" as const }
    const [real, demo, sent, prospects, contacted] = await Promise.all([
      supabase.from("enquiries").select("id", opts).not("buyer_id", "is", null),
      supabase.from("enquiries").select("id", opts).is("buyer_id", null),
      supabase.from("outreach_messages").select("id", opts).eq("status", "sent"),
      supabase.from("outreach_prospects").select("id", opts),
      supabase.from("outreach_prospects").select("id", opts).neq("status", "new"),
    ])
    return {
      configured: true,
      enquiriesReal: real.count ?? 0,
      enquiriesDemo: demo.count ?? 0,
      emailsSent: sent.count ?? 0,
      prospectsTotal: prospects.count ?? 0,
      prospectsContacted: contacted.count ?? 0,
    }
  } catch {
    return empty
  }
}
