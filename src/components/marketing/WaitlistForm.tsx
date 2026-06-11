"use client"

import { useState } from "react"
import { toast } from "sonner"
import { CheckCircle2 } from "lucide-react"

import { joinWaitlist, type WaitlistRole } from "@/app/actions/waitlist"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { COMMODITIES } from "@/lib/seo/landing"

const ROLES: { value: WaitlistRole; label: string; hint: string }[] = [
  { value: "operator", label: "I run a mine", hint: "List free as a founding mine" },
  { value: "buyer", label: "I buy minerals", hint: "Get early access to verified supply" },
  { value: "investor", label: "I invest", hint: "See SA mine-asset deal flow" },
]

export function WaitlistForm({ defaultRole = "operator", dark = false }: { defaultRole?: WaitlistRole; dark?: boolean }) {
  const [role, setRole] = useState<WaitlistRole>(defaultRole)
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    setLoading(true)
    try {
      const res = await joinWaitlist({
        role,
        email: String(fd.get("email") ?? ""),
        company: String(fd.get("company") ?? ""),
        commodity: String(fd.get("commodity") ?? ""),
      })
      if (!res.ok) {
        toast.error("Could not join", { description: res.error })
        return
      }
      setDone(true)
      toast.success("You're on the list", { description: "We'll be in touch as we onboard founding members." })
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    return (
      <div className={cn("flex items-start gap-3 rounded-xl border p-5", dark ? "border-white/15 bg-white/5 text-white" : "border-green-200 bg-green-50 text-green-800")}>
        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-green-500" />
        <div>
          <p className="font-semibold">You&apos;re on the founding list.</p>
          <p className={cn("mt-1 text-sm", dark ? "text-white/70" : "text-green-700")}>
            We&apos;ll reach out personally as we onboard founding members. No spam — reply STOP anytime.
          </p>
        </div>
      </div>
    )
  }

  const labelCls = dark ? "text-white/80" : "text-charcoal/70"

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <Label className={labelCls}>I am a…</Label>
        <div className="mt-1.5 grid grid-cols-3 gap-2">
          {ROLES.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => setRole(r.value)}
              className={cn(
                "rounded-lg border px-3 py-2 text-center text-sm font-medium transition-colors",
                role === r.value
                  ? "border-gold bg-gold/15 text-navy"
                  : dark
                    ? "border-white/20 bg-white/5 text-white/80 hover:border-white/40"
                    : "border-slate-200 bg-white text-charcoal/70 hover:border-gold/50"
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
        <p className={cn("mt-1.5 text-xs", dark ? "text-white/50" : "text-charcoal/50")}>
          {ROLES.find((r) => r.value === role)?.hint}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="wl-email" className={labelCls}>Work email</Label>
          <Input id="wl-email" name="email" type="email" required placeholder="you@company.com" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="wl-company" className={labelCls}>Company (optional)</Label>
          <Input id="wl-company" name="company" placeholder="Company name" />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="wl-commodity" className={labelCls}>
          {role === "operator" ? "What do you mine? (optional)" : "Commodity of interest (optional)"}
        </Label>
        <select
          id="wl-commodity"
          name="commodity"
          className={cn(
            "flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold",
            dark ? "border-white/15 bg-white/5 text-white [&>option]:text-black" : "border-slate-200 bg-white text-charcoal"
          )}
          defaultValue=""
        >
          <option value="">Select a commodity</option>
          {COMMODITIES.map((c) => (
            <option key={c.slug} value={c.label}>{c.label}</option>
          ))}
        </select>
      </div>

      <Button type="submit" disabled={loading} className="w-full bg-gold text-navy hover:bg-gold-light">
        {loading ? "Joining…" : role === "operator" ? "Join as a Founding Mine — free" : "Request early access"}
      </Button>
      <p className={cn("text-center text-xs", dark ? "text-white/50" : "text-charcoal/50")}>
        POPIA-friendly. We only contact you about OreDesk. Reply STOP to opt out anytime.
      </p>
    </form>
  )
}

export default WaitlistForm
