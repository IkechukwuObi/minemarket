"use server"

import { createAdminClient } from "@/lib/supabase/server"
import { isSupabaseConfigured } from "@/lib/data"
import type { ProspectStatus } from "@/lib/outreach/data"

export type ProspectInput = {
  company_name: string
  contact_name?: string
  role_title?: string
  email?: string
  phone?: string
  province?: string
  commodities?: string[]
  tier?: number
  segment?: "operator" | "buyer" | "investor"
  source?: string
  lawful_basis?: string
}

export type ImportResult = {
  ok: boolean
  inserted?: number
  skippedExisting?: number
  skippedSuppressed?: number
  error?: string
}

/** Bulk import prospects: dedupes against existing + suppression list, then inserts. */
export async function importProspects(rows: ProspectInput[]): Promise<ImportResult> {
  if (!isSupabaseConfigured()) return { ok: false, error: "Supabase not configured." }
  try {
    const supabase = await createAdminClient()
    const clean = rows
      .map((r) => ({ ...r, company_name: r.company_name?.trim(), email: r.email?.trim().toLowerCase() || undefined }))
      .filter((r) => r.company_name)

    const emails = clean.map((r) => r.email).filter(Boolean) as string[]

    // Existing prospects + suppressed emails
    const [{ data: existing }, { data: suppressed }] = await Promise.all([
      emails.length ? supabase.from("outreach_prospects").select("email").in("email", emails) : Promise.resolve({ data: [] as { email: string }[] }),
      emails.length ? supabase.from("outreach_suppression").select("email").in("email", emails) : Promise.resolve({ data: [] as { email: string }[] }),
    ])
    const existingSet = new Set((existing ?? []).map((e) => e.email?.toLowerCase()))
    const suppressedSet = new Set((suppressed ?? []).map((e) => e.email?.toLowerCase()))

    let skippedExisting = 0
    let skippedSuppressed = 0
    const toInsert = clean.filter((r) => {
      if (r.email && suppressedSet.has(r.email)) { skippedSuppressed++; return false }
      if (r.email && existingSet.has(r.email)) { skippedExisting++; return false }
      return true
    })

    if (toInsert.length === 0) return { ok: true, inserted: 0, skippedExisting, skippedSuppressed }

    const { error } = await supabase.from("outreach_prospects").insert(
      toInsert.map((r) => ({
        company_name: r.company_name,
        contact_name: r.contact_name ?? null,
        role_title: r.role_title ?? null,
        email: r.email ?? null,
        phone: r.phone ?? null,
        province: r.province ?? null,
        commodities: r.commodities ?? [],
        tier: r.tier ?? 2,
        segment: r.segment ?? "operator",
        source: r.source ?? null,
        lawful_basis: r.lawful_basis ?? null,
        status: "new",
      }))
    )
    if (error) return { ok: false, error: error.message }
    return { ok: true, inserted: toInsert.length, skippedExisting, skippedSuppressed }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Unexpected error" }
  }
}

export async function addProspect(input: ProspectInput): Promise<ImportResult> {
  return importProspects([input])
}

export async function setProspectStatus(id: string, status: ProspectStatus): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured()) return { ok: false, error: "Supabase not configured." }
  try {
    const supabase = await createAdminClient()
    const { error } = await supabase.from("outreach_prospects").update({ status }).eq("id", id)
    if (error) return { ok: false, error: error.message }
    return { ok: true }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Unexpected error" }
  }
}

/** Add an email to the permanent suppression list and mark any matching prospect opted-out. */
export async function suppressEmail(email: string, reason = "manual"): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured()) return { ok: false, error: "Supabase not configured." }
  const e = email.trim().toLowerCase()
  if (!e) return { ok: false, error: "Email required." }
  try {
    const supabase = await createAdminClient()
    const { data: existing } = await supabase.from("outreach_suppression").select("id").eq("email", e).limit(1)
    if (!existing || existing.length === 0) {
      await supabase.from("outreach_suppression").insert({ email: e, reason })
    }
    await supabase
      .from("outreach_prospects")
      .update({ status: "suppressed", consent_status: "opted_out" })
      .eq("email", e)
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Unexpected error" }
  }
}
