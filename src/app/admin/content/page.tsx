import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import { ContentStudio } from "@/components/admin/ContentStudio"
import { getCurrentUser, isSupabaseConfigured } from "@/lib/data"

export const metadata = { title: "Content Studio | OreDesk" }

export default async function ContentStudioPage() {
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
      <Link href="/admin" className="inline-flex items-center gap-1 text-sm text-white/55 hover:text-gold">
        <ArrowLeft className="size-4" /> Back to Admin
      </Link>
      <h1 className="mt-4 font-mega text-3xl text-white">LinkedIn Content Studio</h1>
      <p className="mt-2 max-w-2xl text-white/60">
        Generate founder-voiced LinkedIn posts for OreDesk. Pre-launch honest, South African
        mining specific, with a soft invite to the Founding Mines programme. Nothing is published
        automatically. Review, copy, and post yourself.
      </p>
      <div className="mt-8">
        <ContentStudio />
      </div>
    </main>
  )
}
