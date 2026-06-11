// Local types for the auto-publish pipeline. Kept separate from the central
// Supabase Database type on purpose: content_posts is accessed with an `as any`
// cast until the integrator regenerates the Database type, so this file is the
// source of truth for the queue's shape on the TS side.

export type Platform = "linkedin" | "facebook" | "x"

export type PostStatus = "draft" | "approved" | "scheduled" | "posted" | "failed"

/** Mirrors the content_posts table (migration 006). */
export interface ContentPost {
  id: string
  created_at: string
  updated_at: string
  body: string
  hashtags: string[]
  platforms: Platform[]
  status: PostStatus
  scheduled_at: string | null
  posted_at: string | null
  platform_results: PublishOutcome[] | null
  angle: string | null
  commodity: string | null
  created_by: string | null
}

/** Result of attempting to publish to a single platform. */
export interface PublishOutcome {
  platform: Platform
  ok: boolean
  /** true when the adapter is not configured (token missing / stub) — not a hard failure. */
  skipped?: boolean
  /** provider-side id of the created post, when available. */
  id?: string
  error?: string
}
