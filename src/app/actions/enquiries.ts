"use server"

import { createAdminClient } from "@/lib/supabase/server"
import { isSupabaseConfigured } from "@/lib/data"
import type { DealDeskStage } from "@/lib/sample-data"

export type ActionResult = { ok: boolean; error?: string }

/**
 * Admin: move a lead through the Deal Desk pipeline.
 * No-ops (returns ok) when Supabase isn't configured, so the sample-data UI
 * keeps working in development.
 */
export async function updateDealDeskStatus(
  id: string,
  status: DealDeskStage
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { ok: true }
  try {
    const supabase = await createAdminClient()
    const { error } = await supabase
      .from("enquiries")
      .update({ deal_desk_status: status })
      .eq("id", id)
    if (error) return { ok: false, error: error.message }
    return { ok: true }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Unexpected error" }
  }
}

/** Admin: open (or reuse) a Deal Room for an enquiry, and return its id. */
export async function createDealRoom(enquiryId: string): Promise<{ ok: boolean; id?: string; error?: string }> {
  if (!isSupabaseConfigured()) return { ok: true, id: enquiryId } // demo fallback
  try {
    const supabase = await createAdminClient()
    const { data: existing } = await supabase
      .from("deal_rooms")
      .select("id")
      .eq("enquiry_id", enquiryId)
      .limit(1)
    if (existing && existing.length > 0) return { ok: true, id: existing[0].id }

    const { data, error } = await supabase
      .from("deal_rooms")
      .insert({
        enquiry_id: enquiryId,
        buyer_id: null,
        seller_id: null,
        status: "active",
        expires_at: new Date(Date.now() + 30 * 864e5).toISOString(),
        last_activity_at: new Date().toISOString(),
      })
      .select("id")
      .single()
    if (error) return { ok: false, error: error.message }
    return { ok: true, id: data?.id }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Unexpected error" }
  }
}

export type NewEnquiry = {
  mine_id: string
  buyer_name: string
  buyer_email: string
  buyer_phone?: string
  buyer_company?: string
  buyer_company_registration?: string
  buyer_country: string
  mineral_interest?: string
  monthly_volume_needed?: number
  required_certifications?: string[]
  preferred_contract_length?: string
  message?: string
}

/**
 * Buyer: create an enquiry against a mine (a new inbound lead).
 * No-ops (returns ok) when Supabase isn't configured.
 */
export async function createEnquiry(input: NewEnquiry): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { ok: true }
  try {
    // Use the service-role client: this trusted server action is the boundary,
    // so public (logged-out) buyers can submit enquiries. RLS still blocks any
    // direct client-side inserts.
    const supabase = await createAdminClient()
    const { error } = await supabase.from("enquiries").insert({
      mine_id: input.mine_id,
      buyer_id: null,
      buyer_name: input.buyer_name,
      buyer_email: input.buyer_email,
      buyer_phone: input.buyer_phone ?? null,
      buyer_company: input.buyer_company ?? null,
      buyer_company_registration: input.buyer_company_registration ?? null,
      buyer_country: input.buyer_country,
      buyer_type: null,
      mineral_interest: input.mineral_interest ?? null,
      monthly_volume_needed: input.monthly_volume_needed ?? null,
      preferred_currency: null,
      required_certifications: input.required_certifications ?? [],
      preferred_contract_length: input.preferred_contract_length ?? null,
      message: input.message ?? null,
      preferred_shipping_terms: [],
      admin_notes: null,
      deal_desk_status: "pending",
      status: "unread",
    })
    if (error) return { ok: false, error: error.message }
    return { ok: true }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Unexpected error" }
  }
}
