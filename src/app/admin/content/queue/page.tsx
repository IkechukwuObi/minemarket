import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import { ContentQueue } from "@/components/admin/ContentQueue"
import { getCurrentUser, isSupabaseConfigured } from "@/lib/data"

export const metadata = { title: "Content Queue | OreDesk" }

export default async function ContentQueuePage() {
  // Defense in depth: middleware already gates /admin to the admin role, but we
  // re-check here so the page never renders for a non-admin if it is reached
  // directly. When Supabase is not configured we skip the check (dev fallback).
  if (isSupabaseConfigured()) {
    const user = await getCurrentUser()
    if (!user || user.userType !== "admin") {
      redirect("/dashboard")
    }
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-12 animate-fadeInUp bg-obsidian text-white">
      <Link href="/admin/content" className="inline-flex items-center gap-1 text-sm text-white/55 hover:text-gold">
        <ArrowLeft className="size-4" /> Back to Content Studio
      </Link>
      <h1 className="mt-4 font-mega text-3xl text-white">Content Queue</h1>
      <p className="mt-2 max-w-2xl text-white/60">
        Review, approve, schedule, and publish generated posts. LinkedIn publishes once an access
        token is connected. Other platforms stay disabled until configured. Scheduled posts go out
        automatically via the daily cron.
      </p>
      <div className="mt-8">
        <ContentQueue />
      </div>
    </main>
  )
}
