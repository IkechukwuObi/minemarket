import { NextResponse, type NextRequest } from "next/server"

import { createAdminClient } from "@/lib/supabase/server"
import { isSupabaseConfigured } from "@/lib/data"

function page(message: string) {
  return new NextResponse(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>OreDesk — Opt out</title>
<style>body{font-family:system-ui,Segoe UI,Arial,sans-serif;background:#1A2E4A;color:#fff;display:flex;min-height:100vh;align-items:center;justify-content:center;margin:0}.c{max-width:30rem;padding:2.5rem;text-align:center}h1{color:#C49A1A;font-size:1.5rem;margin:0 0 .75rem}p{color:rgba(255,255,255,.8);line-height:1.5}</style>
</head><body><div class="c"><h1>OreDesk</h1><p>${message}</p></div></body></html>`,
    { headers: { "content-type": "text/html; charset=utf-8" } }
  )
}

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("e")
  let email = ""
  try {
    email = token ? Buffer.from(token, "base64url").toString("utf8") : ""
  } catch {
    email = ""
  }

  if (email && isSupabaseConfigured()) {
    const e = email.trim().toLowerCase()
    try {
      const supabase = await createAdminClient()
      const { data: existing } = await supabase.from("outreach_suppression").select("id").eq("email", e).limit(1)
      if (!existing || existing.length === 0) {
        await supabase.from("outreach_suppression").insert({ email: e, reason: "opted_out" })
      }
      await supabase
        .from("outreach_prospects")
        .update({ status: "suppressed", consent_status: "opted_out" })
        .eq("email", e)
    } catch {
      // fall through to a generic confirmation either way
    }
  }

  return page(
    "You've been unsubscribed and will not receive further emails from us. Thank you — and apologies for the interruption."
  )
}
