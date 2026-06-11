import "server-only"

import { createClient } from "@/lib/supabase/server"
import { isSupabaseConfigured } from "@/lib/data"

export type ProspectStatus =
  | "new"
  | "in_sequence"
  | "replied"
  | "meeting"
  | "converted"
  | "unqualified"
  | "suppressed"

export type Prospect = {
  id: string
  segment: "operator" | "investor"
  company_name: string
  contact_name: string | null
  role_title: string | null
  email: string | null
  phone: string | null
  province: string | null
  commodities: string[]
  tier: number
  source: string | null
  lawful_basis: string | null
  consent_status: "none" | "opted_in" | "opted_out"
  status: ProspectStatus
  notes: string | null
  created_at: string
}

export type SuppressionEntry = { email: string | null; reason: string; created_at: string }

/** All prospects (admin only). Returns [] if the outreach tables aren't migrated yet. */
export async function getProspects(): Promise<Prospect[]> {
  if (!isSupabaseConfigured()) return []
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("outreach_prospects")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1000)
    if (error || !data) return []
    return data as Prospect[]
  } catch {
    return []
  }
}

export async function getSuppression(): Promise<SuppressionEntry[]> {
  if (!isSupabaseConfigured()) return []
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("outreach_suppression")
      .select("email, reason, created_at")
      .order("created_at", { ascending: false })
      .limit(500)
    if (error || !data) return []
    return data as SuppressionEntry[]
  } catch {
    return []
  }
}

/** True when Resend is configured (API key present) so emails can actually send. */
export function isResendConfigured(): boolean {
  const key = process.env.RESEND_API_KEY
  const from = process.env.RESEND_FROM_EMAIL
  return Boolean(
    key && key.startsWith("re_") && !key.includes("your_key") && from && from.includes("@")
  )
}

/** True when Gmail SMTP is configured (send genuinely as the founder's Gmail, no domain needed). */
export function isGmailConfigured(): boolean {
  return Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD)
}

/** True when any email provider is configured. */
export function isSendConfigured(): boolean {
  return isGmailConfigured() || isResendConfigured()
}

/** True once the migration has been applied (table exists). */
export async function isOutreachReady(): Promise<boolean> {
  if (!isSupabaseConfigured()) return false
  try {
    const supabase = await createClient()
    const { error } = await supabase.from("outreach_prospects").select("id", { head: true, count: "exact" })
    return !error
  } catch {
    return false
  }
}
