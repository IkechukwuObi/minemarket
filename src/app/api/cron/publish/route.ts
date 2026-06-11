import { NextResponse } from "next/server"

import { createAdminClient } from "@/lib/supabase/server"
import { publishPost } from "@/lib/publish"
import type { ContentPost, PublishOutcome } from "@/lib/publish/types"

export const dynamic = "force-dynamic"

function isMissingTable(message?: string): boolean {
  if (!message) return false
  const m = message.toLowerCase()
  return m.includes("does not exist") || m.includes("could not find the table") || m.includes("schema cache")
}

/**
 * Vercel Cron entrypoint. Publishes any scheduled posts whose scheduled_at has
 * passed. Vercel Cron sends `Authorization: Bearer <CRON_SECRET>`; we require it
 * only when CRON_SECRET is set, so the route stays usable in local dev.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (secret) {
    const auth = request.headers.get("authorization")
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 })
    }
  }

  let supabase
  try {
    supabase = await createAdminClient()
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : "Supabase unavailable", published: 0 },
      { status: 500 }
    )
  }

  const nowISO = new Date().toISOString()

  const { data, error } = await ((supabase as any).from("content_posts"))
    .select("*")
    .eq("status", "scheduled")
    .lte("scheduled_at", nowISO)
    .order("scheduled_at", { ascending: true })

  if (error) {
    const friendly = isMissingTable(error.message)
      ? "content_posts not migrated yet — apply migration 006."
      : error.message
    return NextResponse.json({ ok: false, error: friendly, published: 0 }, { status: 200 })
  }

  const posts = (data ?? []) as ContentPost[]
  const summary: Array<{ id: string; ok: boolean; results: PublishOutcome[] }> = []
  let published = 0
  let failed = 0

  for (const p of posts) {
    const results = await publishPost({
      body: p.body,
      hashtags: p.hashtags ?? [],
      platforms: p.platforms ?? ["linkedin"],
    })
    const anyPublished = results.some((r) => r.ok)
    if (anyPublished) published++
    else failed++

    await ((supabase as any).from("content_posts"))
      .update({
        status: anyPublished ? "posted" : "failed",
        platform_results: results,
        posted_at: anyPublished ? new Date().toISOString() : null,
      })
      .eq("id", p.id)

    summary.push({ id: p.id, ok: anyPublished, results })
  }

  return NextResponse.json({
    ok: true,
    processed: posts.length,
    published,
    failed,
    at: nowISO,
    summary,
  })
}
