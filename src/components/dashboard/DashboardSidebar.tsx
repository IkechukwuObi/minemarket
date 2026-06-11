"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { LayoutDashboard, Pickaxe, Inbox, Bell, CreditCard, LogOut, TrendingUp } from "lucide-react"

import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase/client"

const LINKS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/listings", label: "My Listings", icon: Pickaxe },
  { href: "/dashboard/presence", label: "Digital Presence", icon: TrendingUp },
  { href: "/dashboard/enquiries", label: "Enquiries", icon: Inbox },
  { href: "/dashboard/alerts", label: "Commodity Alerts", icon: Bell },
  { href: "/dashboard/subscription", label: "Subscription", icon: CreditCard },
]

export function DashboardSidebar() {
  const pathname = usePathname()
  const router = useRouter()

  async function signOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/")
    router.refresh()
  }

  return (
    <nav className="flex flex-row gap-1 overflow-x-auto rounded-xl border border-white/10 bg-obsidian-2 p-2 lg:flex-col lg:overflow-visible">
      {LINKS.map((l) => {
        const active = l.href === "/dashboard" ? pathname === l.href : pathname.startsWith(l.href)
        return (
          <Link
            key={l.href}
            href={l.href}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active ? "bg-gold text-obsidian" : "text-white/60 hover:bg-white/5 hover:text-white"
            )}
          >
            <l.icon className="size-4" />
            {l.label}
          </Link>
        )
      })}
      <button
        type="button"
        onClick={signOut}
        className="mt-0 flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white/60 transition-colors hover:bg-white/5 hover:text-red-400 lg:mt-2 lg:border-t lg:border-white/10 lg:pt-3"
      >
        <LogOut className="size-4" />
        Sign Out
      </button>
    </nav>
  )
}

export default DashboardSidebar
