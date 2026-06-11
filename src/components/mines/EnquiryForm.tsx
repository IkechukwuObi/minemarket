"use client"

import { useState } from "react"
import { toast } from "sonner"

import type { Mine } from "@/lib/types"
import { cn } from "@/lib/utils"
import { CERTIFICATIONS } from "@/lib/minerals"
import { createEnquiry } from "@/app/actions/enquiries"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const COUNTRIES = [
  "South Africa", "Botswana", "Namibia", "Mozambique", "Zambia", "Zimbabwe",
  "China", "India", "Japan", "South Korea", "Switzerland", "Germany",
  "Netherlands", "United Kingdom", "United States", "United Arab Emirates",
  "Saudi Arabia", "Turkey", "Italy", "Spain", "France", "Brazil", "Australia",
  "Singapore", "Malaysia", "Indonesia", "Other",
]

const CONTRACT_LENGTHS = [
  "Spot / one-off",
  "3 months",
  "6 months",
  "12 months",
  "Multi-year offtake",
]

/** Dark-card styling for shadcn Input / Select / Textarea sitting on obsidian. */
const inputDark = "bg-white/5 border-white/15 text-white placeholder:text-white/40"

export function EnquiryForm({ mine }: { mine: Mine }) {
  const [mode, setMode] = useState<"local" | "international">("local")
  const [submitting, setSubmitting] = useState(false)
  const [certs, setCerts] = useState<string[]>([])

  const toggleCert = (c: string) =>
    setCerts((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]))

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    setSubmitting(true)
    try {
      const result = await createEnquiry({
        mine_id: mine.id,
        buyer_name: String(fd.get("full_name") ?? ""),
        buyer_email: String(fd.get("email") ?? ""),
        buyer_phone: fd.get("phone") ? String(fd.get("phone")) : undefined,
        buyer_company: fd.get("company") ? String(fd.get("company")) : undefined,
        buyer_company_registration: fd.get("company_reg") ? String(fd.get("company_reg")) : undefined,
        buyer_country: mode === "international" ? String(fd.get("country") ?? "") : "South Africa",
        mineral_interest: fd.get("mineral") ? String(fd.get("mineral")) : mine.mineral_types[0],
        monthly_volume_needed: fd.get("volume") ? Number(fd.get("volume")) : undefined,
        required_certifications: certs,
        preferred_contract_length: fd.get("contract_length") ? String(fd.get("contract_length")) : undefined,
        message: String(fd.get("message") ?? ""),
      })
      if (!result.ok) {
        toast.error("Couldn't send enquiry", { description: result.error })
        return
      }
      toast.success("Enquiry sent", {
        description: `Your enquiry to ${mine.operator_name} has been recorded. The operator (or our Deal Desk) will be in touch.`,
      })
      form.reset()
      setCerts([])
    } finally {
      setSubmitting(false)
    }
  }

  const tabBtn = (active: boolean) =>
    cn(
      "flex-1 rounded-md px-4 py-2 text-sm font-medium transition-colors",
      active ? "bg-gold text-obsidian" : "text-white/55 hover:text-white"
    )

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Local / International toggle */}
      <div className="flex gap-1 rounded-lg border border-white/15 bg-white/5 p-1">
        <button type="button" className={tabBtn(mode === "local")} onClick={() => setMode("local")}>
          Local Enquiry
        </button>
        <button type="button" className={tabBtn(mode === "international")} onClick={() => setMode("international")}>
          International Enquiry
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full Name" required>
          <Input name="full_name" required placeholder="Jane Buyer" className={inputDark} />
        </Field>
        <Field label="Email Address" required>
          <Input name="email" type="email" required placeholder="jane@company.com" className={inputDark} />
        </Field>
        <Field label="Company Name">
          <Input name="company" placeholder="Acme Commodities Ltd" className={inputDark} />
        </Field>
        <Field label="Company Registration No." required>
          <Input name="company_reg" required placeholder="2021/123456/07" className={inputDark} />
        </Field>
        <Field label="Phone Number">
          <Input name="phone" placeholder="+27 ..." className={inputDark} />
        </Field>
        <Field label="Mineral of Interest">
          <Select name="mineral" defaultValue={mine.mineral_types[0]}>
            <SelectTrigger className={inputDark}><SelectValue placeholder="Select mineral" /></SelectTrigger>
            <SelectContent>
              {mine.mineral_types.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Monthly Volume Needed (tonnes)">
          <Input name="volume" type="number" min={0} placeholder="e.g. 5000" className={inputDark} />
        </Field>

        {mode === "international" && (
          <Field label="Country" required>
            <Select name="country">
              <SelectTrigger className={inputDark}><SelectValue placeholder="Select country" /></SelectTrigger>
              <SelectContent>
                {COUNTRIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
        )}

        <Field label="Preferred Contract Length">
          <Select name="contract_length">
            <SelectTrigger className={inputDark}><SelectValue placeholder="Select contract length" /></SelectTrigger>
            <SelectContent>
              {CONTRACT_LENGTHS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
      </div>

      {/* Required certifications */}
      <div>
        <Label className="text-white/70">Required Certifications from Mine</Label>
        <div className="mt-2 flex flex-wrap gap-2">
          {CERTIFICATIONS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => toggleCert(c)}
              aria-pressed={certs.includes(c)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                certs.includes(c)
                  ? "border-gold bg-gold text-obsidian"
                  : "border-white/15 bg-white/5 text-white/70 hover:border-gold/60 hover:text-white"
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <Field label="Message" required>
        <Textarea name="message" required rows={4} placeholder="Describe your requirement, specifications and timeline." className={inputDark} />
      </Field>

      <Button type="submit" disabled={submitting} className="w-full rounded-full bg-gold text-obsidian hover:bg-gold-light sm:w-auto">
        {submitting ? "Sending…" : "Send Enquiry"}
      </Button>
      <p className="text-xs text-white/45">
        OreDesk is a directory &amp; connection platform — transactions occur off-platform.
      </p>
    </form>
  )
}

function Field({
  label,
  required,
  children,
}: {
  label: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-white/70">
        {label} {required && <span className="text-ember">*</span>}
      </Label>
      {children}
    </div>
  )
}

export default EnquiryForm
