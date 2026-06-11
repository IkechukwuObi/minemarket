"use server"

import { createAdminClient } from "@/lib/supabase/server"
import { isSupabaseConfigured } from "@/lib/data"

export type WaitlistRole = "operator" | "buyer" | "investor"
export type WaitlistResult = { ok: boolean; error?: string }

export type WaitlistInput = {
  role: WaitlistRole
  email: string
  company?: string
  province?: string
  commodity?: string
  name?: string
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Founding-member / waitlist signup. Stored as an inbound prospect in
 * outreach_prospects (consent opted_in, status new) so it lands in the
 * Outreach Console pipeline. Reuses the existing table — no schema change.
 */
export async function joinWaitlist(input: WaitlistInput): Promise<WaitlistResult> {
  const email = (input.email ?? "").trim().toLowerCase()
  if (!EMAIL_RE.test(email)) return { ok: false, error: "Please enter a valid email address." }
  const segment = input.role

  // Pre-launch with no backend yet: accept gracefully so the form still works.
  if (!isSupabaseConfigured()) return { ok: true }

  try {
    const supabase = await createAdminClient()
    // Idempotent: if this email already signed up, treat as success. There is
    // no unique constraint on the column, so we can't rely on upsert/onConflict.
    const { data: existing } = await supabase
      .from("outreach_prospects")
      .select("id")
      .eq("email", email)
      .limit(1)
    if (existing && existing.length > 0) return { ok: true }

    const { error } = await supabase.from("outreach_prospects").insert({
      segment,
      company_name: (input.company ?? "").trim() || email,
      contact_name: (input.name ?? "").trim() || null,
      email,
      province: (input.province ?? "").trim() || null,
      commodities: input.commodity ? [input.commodity] : [],
      source: "waitlist",
      consent_status: "opted_in",
      status: "new",
      lawful_basis: "consent (inbound waitlist signup)",
      notes: `Founding-member waitlist signup (${input.role}).`,
    })
    if (error) return { ok: false, error: error.message }
    return { ok: true }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Unexpected error" }
  }
}
