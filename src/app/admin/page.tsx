import Link from "next/link"
import { Megaphone, PenLine, CalendarClock } from "lucide-react"

import { AdminPanel } from "@/components/admin/AdminPanel"
import { ActivityOverview } from "@/components/admin/ActivityOverview"
import { getAllMines, getEnquiries } from "@/lib/data"
import { Button } from "@/components/ui/button"

export const metadata = { title: "Admin Panel | OreDesk" }

export default async function AdminPage() {
  const [mines, enquiries] = await Promise.all([getAllMines(), getEnquiries()])

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-12 animate-fadeInUp bg-obsidian text-white">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-mega text-3xl text-white">Admin Panel</h1>
          <p className="mt-2 text-white/55">Manage mine listings and buyer enquiries.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="outline" className="border-white/15 bg-transparent text-white/80 hover:bg-white/5 hover:text-white">
            <Link href="/admin/content"><PenLine className="size-4" /> Content Studio</Link>
          </Button>
          <Button asChild variant="outline" className="border-white/15 bg-transparent text-white/80 hover:bg-white/5 hover:text-white">
            <Link href="/admin/content/queue"><CalendarClock className="size-4" /> Content Queue</Link>
          </Button>
          <Button asChild className="bg-gold text-obsidian hover:bg-gold-light">
            <Link href="/admin/outreach"><Megaphone className="size-4" /> Outreach Engine</Link>
          </Button>
        </div>
      </div>
      <div className="mt-8">
        <ActivityOverview />
      </div>
      <div className="mt-8">
        <AdminPanel mines={mines} enquiries={enquiries} />
      </div>
    </main>
  )
}
