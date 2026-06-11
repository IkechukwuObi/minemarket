import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { OutreachConsole } from "@/components/admin/OutreachConsole"
import { getProspects, getSuppression, isOutreachReady, isSendConfigured } from "@/lib/outreach/data"

export const metadata = { title: "Outreach | OreDesk" }

export default async function OutreachPage() {
  const [prospects, suppression, ready] = await Promise.all([
    getProspects(),
    getSuppression(),
    isOutreachReady(),
  ])
  const resendReady = isSendConfigured()

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-12 animate-fadeInUp bg-obsidian text-white">
      <Link href="/admin" className="inline-flex items-center gap-1 text-sm text-white/55 hover:text-gold">
        <ArrowLeft className="size-4" /> Back to Admin
      </Link>
      <h1 className="mt-4 font-mega text-3xl text-white">Outreach Engine</h1>
      <p className="mt-2 max-w-2xl text-white/60">
        Onboard South African mines and reach investors — segmented, personalized, and
        POPIA-compliant (every send checks the suppression list and carries an opt-out).
      </p>
      <div className="mt-8">
        <OutreachConsole prospects={prospects} suppression={suppression} ready={ready} resendReady={resendReady} />
      </div>
    </main>
  )
}
