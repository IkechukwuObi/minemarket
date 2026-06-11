"use client"

import { Check } from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { PRICING_TIERS } from "@/lib/pricing"

const CURRENT = "free"

export default function DashboardSubscriptionPage() {
  return (
    <div>
      <h1 className="font-mega text-3xl text-white">Subscription</h1>
      <p className="mt-1 text-white/60">
        Manage your plan. SA operators pay in ZAR via PayFast; international buyers via Stripe (USD).
      </p>

      <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm">
        <span className="text-white/55">Current plan:</span>
        <span className="font-semibold capitalize text-gold">{CURRENT.replace("_", " ")}</span>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {PRICING_TIERS.map((t) => {
          const isCurrent = t.id === CURRENT
          return (
            <div
              key={t.id}
              className={cn(
                "flex flex-col rounded-2xl border bg-obsidian-2 p-6",
                isCurrent ? "border-gold ring-1 ring-gold" : "border-white/10"
              )}
            >
              <h2 className="font-display font-semibold text-white">{t.name}</h2>
              <p className="mt-2">
                <span className="font-mega text-2xl text-gold">{t.price}</span>
                <span className="text-sm text-white/45">{t.cadence}</span>
              </p>
              <ul className="mt-4 flex-1 space-y-2 text-sm text-white/70">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-green-400" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                disabled={isCurrent}
                onClick={() =>
                  toast("Billing not wired yet", {
                    description: `Upgrade to ${t.name} will use ${t.id === "private_network" ? "a sales contact" : "PayFast / Stripe"} once configured.`,
                  })
                }
                className={cn("mt-6", isCurrent ? "border-white/15 bg-transparent text-white hover:bg-white/5 hover:text-white" : "bg-gold text-obsidian hover:bg-gold-light")}
                variant={isCurrent ? "outline" : "default"}
              >
                {isCurrent ? "Current Plan" : t.id === "private_network" ? "Contact Sales" : "Upgrade"}
              </Button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
