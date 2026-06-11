"use server"

import { createClient, createAdminClient } from "@/lib/supabase/server"
import { isSupabaseConfigured } from "@/lib/data"
import type { MineStatusEnum } from "@/lib/types"

export type ActionResult = { ok: boolean; error?: string; id?: string }

export type MineInput = {
  name: string
  operator_name: string
  dmpr_number?: string
  mineral_types: string[]
  province?: string | null
  mine_type?: string | null
  description?: string | null
  monthly_production_tonnes?: number | null
  ore_grade?: string | null
  nearest_port?: string | null
  distance_to_port_km?: number | null
  transport_mode?: string[]
  has_international_export?: boolean
  annual_export_volume_tonnes?: number | null
  preferred_shipping_terms?: string[]
  invoice_currency?: string[]
}

/**
 * Operator: submit a new mine listing (status 'pending', awaiting admin approval).
 * Requires an authenticated seller/admin (RLS `mines_seller_insert`).
 */
export async function createMine(input: MineInput): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { ok: true }
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { ok: false, error: "You must be signed in as an operator to list a mine." }

    const { data, error } = await supabase
      .from("mines")
      .insert({
        owner_id: user.id,
        name: input.name,
        operator_name: input.operator_name,
        mineral_types: input.mineral_types,
        province: input.province ?? null,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        mine_type: (input.mine_type ?? null) as any,
        description: input.description ?? null,
        monthly_production_tonnes: input.monthly_production_tonnes ?? null,
        production_unit: "tonnes/month",
        ore_grade: input.ore_grade ?? null,
        indicative_price_range_zar: null,
        indicative_price_range_usd: null,
        dmpr_number: input.dmpr_number ?? null,
        dmpr_verified: false,
        eia_status: "Unknown",
        water_use_licence: null,
        iso_certifications: [],
        bee_level: null,
        conflict_free_declaration: null,
        community_development_programme: null,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        nearest_port: (input.nearest_port ?? null) as any,
        distance_to_port_km: input.distance_to_port_km ?? null,
        transport_mode: input.transport_mode ?? [],
        has_international_export: input.has_international_export ?? false,
        annual_export_volume_tonnes: input.annual_export_volume_tonnes ?? null,
        preferred_shipping_terms: input.preferred_shipping_terms ?? [],
        invoice_currency: input.invoice_currency ?? [],
        international_enquiries_welcome: true,
        english_speaking_contact: null,
        other_languages: [],
        preferred_contact_method: null,
        best_contact_hours_sast: null,
        mine_photos: [],
        verification_tier: "registered",
        listing_tier: "free",
        featured: false,
        status: "pending",
      })
      .select("id")
      .single()

    if (error) return { ok: false, error: error.message }
    return { ok: true, id: data?.id }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Unexpected error" }
  }
}

/** Admin: approve / reject a listing (service-role bypasses RLS). */
export async function setMineStatus(id: string, status: MineStatusEnum): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { ok: true }
  try {
    const supabase = await createAdminClient()
    const { error } = await supabase.from("mines").update({ status }).eq("id", id)
    if (error) return { ok: false, error: error.message }
    return { ok: true }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Unexpected error" }
  }
}
