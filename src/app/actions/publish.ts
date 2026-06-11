"use server"

import { createAdminClient } from "@/lib/supabase/server"
// Read-only import of the auth helper. We do NOT edit src/lib/data.ts.
import { getCurrentUser, isSupabaseConfigured } from "@/lib/data"
import { publishPost } from "@/lib/publish"
import type { ContentPost, Platform, PublishOutcome } from "@/lib/publish/types"

export type SaveDraftInput = {
  body: string
  hashtags?: string[]
  platforms?: Platform[]
  angle?: string
  commodity?: string
  status?: "draft" | "approved"
}

type ActionResult<T = undefined> = { ok: boolean; error?: string; data?: T }

const TABLE_MISSING = "Content queue not migrated yet. Apply supabase/migrations/006_content_posts.sql in the Supabase SQL editor."

/** Friendly check for "relation does not exist" style errors so the UI can guide the admin. */
function isMissingTable(message?: string): boolean {
  if (!message) return false
  const m = message.toLowerCase()
  return m.includes("does not exist") || m.includes("could not find the table") || m.includes("schema cache")
}

/** Admin guard mirroring the page-level guard. Returns null when allowed, else an
 *  error result. Typed without the data generic so it narrows to any ActionResult<T>. */
async function requireAdmin(): Promise<{ ok: false; error: string } | null> {
  if (!isSupabaseConfigured()) return { ok: false, error: "Supabase not configured." }
  const user = await getCurrentUser()
  if (!user || user.userType !== "admin") return { ok: false, error: "Not authorised." }
  return null
}

/** Save a generated post into the queue (default status: draft). */
export async function saveDraft(input: SaveDraftInput): Promise<ActionResult<{ id: string }>> {
  const denied = await requireAdmin()
  if (denied) return denied
  if (!input.body?.trim()) return { ok: false, error: "Post body is required." }

  try {
    const supabase = await createAdminClient()
    const user = await getCurrentUser()
    const { data, error } = await ((supabase as any).from("content_posts"))
      .insert({
        body: input.body.trim(),
        hashtags: input.hashtags ?? [],
        platforms: input.platforms?.length ? input.platforms : ["linkedin"],
        status: input.status ?? "draft",
        angle: input.angle ?? null,
        commodity: input.commodity ?? null,
        created_by: null,
      })
      .select("id")
      .single()
    if (error) return { ok: false, error: isMissingTable(error.message) ? TABLE_MISSING : error.message }
    // created_by is left null: getCurrentUser exposes email/userType, not the auth uid.
    void user
    return { ok: true, data: { id: (data as { id: string }).id } }
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unexpected error"
    return { ok: false, error: isMissingTable(msg) ? TABLE_MISSING : msg }
  }
}

/** List the queue, newest first. */
export async function listQueue(): Promise<ActionResult<ContentPost[]>> {
  const denied = await requireAdmin()
  if (denied) return { ...denied, data: [] }

  try {
    const supabase = await createAdminClient()
    const { data, error } = await ((supabase as any).from("content_posts"))
      .select("*")
      .order("created_at", { ascending: false })
    if (error) return { ok: false, error: isMissingTable(error.message) ? TABLE_MISSING : error.message, data: [] }
    return { ok: true, data: (data ?? []) as ContentPost[] }
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unexpected error"
    return { ok: false, error: isMissingTable(msg) ? TABLE_MISSING : msg, data: [] }
  }
}

/** Mark a draft as approved (ready to schedule or publish). */
export async function approvePost(id: string): Promise<ActionResult> {
  const denied = await requireAdmin()
  if (denied) return denied
  try {
    const supabase = await createAdminClient()
    const { error } = await ((supabase as any).from("content_posts"))
      .update({ status: "approved" })
      .eq("id", id)
    if (error) return { ok: false, error: isMissingTable(error.message) ? TABLE_MISSING : error.message }
    return { ok: true }
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unexpected error"
    return { ok: false, error: isMissingTable(msg) ? TABLE_MISSING : msg }
  }
}

/** Schedule a post for automatic publish at scheduledAtISO (the cron picks it up). */
export async function schedulePost(id: string, scheduledAtISO: string): Promise<ActionResult> {
  const denied = await requireAdmin()
  if (denied) return denied
  const when = new Date(scheduledAtISO)
  if (Number.isNaN(when.getTime())) return { ok: false, error: "Invalid schedule date/time." }
  try {
    const supabase = await createAdminClient()
    const { error } = await ((supabase as any).from("content_posts"))
      .update({ status: "scheduled", scheduled_at: when.toISOString() })
      .eq("id", id)
    if (error) return { ok: false, error: isMissingTable(error.message) ? TABLE_MISSING : error.message }
    return { ok: true }
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unexpected error"
    return { ok: false, error: isMissingTable(msg) ? TABLE_MISSING : msg }
  }
}

/** Publish a post immediately and record the per-platform results. */
export async function publishNow(id: string): Promise<ActionResult<PublishOutcome[]>> {
  const denied = await requireAdmin()
  if (denied) return denied
  try {
    const supabase = await createAdminClient()
    const { data: post, error: loadErr } = await ((supabase as any).from("content_posts"))
      .select("*")
      .eq("id", id)
      .single()
    if (loadErr) return { ok: false, error: isMissingTable(loadErr.message) ? TABLE_MISSING : loadErr.message }
    if (!post) return { ok: false, error: "Post not found." }

    const p = post as ContentPost
    const results = await publishPost({ body: p.body, hashtags: p.hashtags ?? [], platforms: p.platforms ?? ["linkedin"] })
    const anyPublished = results.some((r) => r.ok)

    const { error: updErr } = await ((supabase as any).from("content_posts"))
      .update({
        status: anyPublished ? "posted" : "failed",
        platform_results: results,
        posted_at: anyPublished ? new Date().toISOString() : null,
      })
      .eq("id", id)
    if (updErr) return { ok: false, error: updErr.message, data: results }

    return { ok: anyPublished, data: results, error: anyPublished ? undefined : "No platform accepted the post (check tokens)." }
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unexpected error"
    return { ok: false, error: isMissingTable(msg) ? TABLE_MISSING : msg }
  }
}

/** Remove a post from the queue. */
export async function deletePost(id: string): Promise<ActionResult> {
  const denied = await requireAdmin()
  if (denied) return denied
  try {
    const supabase = await createAdminClient()
    const { error } = await ((supabase as any).from("content_posts")).delete().eq("id", id)
    if (error) return { ok: false, error: isMissingTable(error.message) ? TABLE_MISSING : error.message }
    return { ok: true }
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unexpected error"
    return { ok: false, error: isMissingTable(msg) ? TABLE_MISSING : msg }
  }
}
