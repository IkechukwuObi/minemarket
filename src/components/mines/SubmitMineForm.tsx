"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { createMine } from "@/app/actions/mines"

import { cn } from "@/lib/utils"
import {
  PROVINCES,
  MINE_TYPES,
  PORTS,
  SHIPPING_TERMS,
  CURRENCIES,
  TRANSPORT_MODES,
} from "@/lib/minerals"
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

const FORM_MINERALS = [
  "Gold", "Coal", "Platinum", "Diamond", "Iron", "Chrome",
  "Manganese", "Copper", "Zinc", "Nickel", "Uranium", "Other",
]

function Chips({
  options,
  selected,
  onToggle,
  prefix = "",
}: {
  options: readonly string[]
  selected: string[]
  onToggle: (v: string) => void
  prefix?: string
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={selected.includes(o)}
          onClick={() => onToggle(o)}
          className={cn(
            "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
            selected.includes(o)
              ? "border-gold bg-gold text-navy"
              : "border-white/15 bg-white/5 text-white/70 hover:border-gold"
          )}
        >
          {prefix}{o}
        </button>
      ))}
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-white/10 bg-obsidian-2 p-6">
      <h2 className="font-display text-lg font-semibold text-white">{title}</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  )
}

function Field({ label, required, full, children }: { label: string; required?: boolean; full?: boolean; children: React.ReactNode }) {
  return (
    <div className={cn("space-y-1.5", full && "sm:col-span-2")}>
      <Label className="text-white/70">{label} {required && <span className="text-gold">*</span>}</Label>
      {children}
    </div>
  )
}

export function SubmitMineForm() {
  const [submitting, setSubmitting] = useState(false)
  const [minerals, setMinerals] = useState<string[]>([])
  const [transport, setTransport] = useState<string[]>([])
  const [terms, setTerms] = useState<string[]>([])
  const [currencies, setCurrencies] = useState<string[]>([])
  const [exporting, setExporting] = useState(false)

  const toggle = (set: React.Dispatch<React.SetStateAction<string[]>>) => (v: string) =>
    set((prev) => (prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]))

  const router = useRouter()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (minerals.length === 0) {
      toast.error("Please select at least one mineral for sale.")
      return
    }
    const form = e.currentTarget
    const fd = new FormData(form)
    setSubmitting(true)
    try {
      const result = await createMine({
        name: String(fd.get("name") ?? ""),
        operator_name: String(fd.get("operator_name") ?? ""),
        dmpr_number: fd.get("dmpr_number") ? String(fd.get("dmpr_number")) : undefined,
        mineral_types: minerals,
        province: fd.get("province") ? String(fd.get("province")) : null,
        mine_type: fd.get("mine_type") ? String(fd.get("mine_type")) : null,
        description: fd.get("description") ? String(fd.get("description")) : null,
        monthly_production_tonnes: fd.get("monthly_production") ? Number(fd.get("monthly_production")) : null,
        ore_grade: fd.get("ore_grade") ? String(fd.get("ore_grade")) : null,
        nearest_port: fd.get("nearest_port") ? String(fd.get("nearest_port")) : null,
        distance_to_port_km: fd.get("distance_km") ? Number(fd.get("distance_km")) : null,
        transport_mode: transport,
        has_international_export: exporting,
        annual_export_volume_tonnes: fd.get("annual_export") ? Number(fd.get("annual_export")) : null,
        preferred_shipping_terms: terms,
        invoice_currency: currencies,
      })
      if (!result.ok) {
        toast.error("Couldn't submit listing", { description: result.error })
        return
      }
      toast.success("Submitted for verification", {
        description: "Our team will verify your DMPR registration and approve your listing, typically within 2-3 business days.",
      })
      form.reset()
      setMinerals([]); setTransport([]); setTerms([]); setCurrencies([]); setExporting(false)
      router.push("/dashboard/listings")
      router.refresh()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Section title="Operator Information">
        <Field label="Company / Operator Name" required><Input name="operator_name" required className="bg-white/5 border-white/15 text-white placeholder:text-white/40" /></Field>
        <Field label="Contact Email" required><Input name="email" type="email" required className="bg-white/5 border-white/15 text-white placeholder:text-white/40" /></Field>
        <Field label="Contact Phone"><Input name="phone" className="bg-white/5 border-white/15 text-white placeholder:text-white/40" /></Field>
        <Field label="DMPR Registration Number" required><Input name="dmpr_number" required className="bg-white/5 border-white/15 text-white placeholder:text-white/40" /></Field>
      </Section>

      <Section title="Mine Details">
        <Field label="Mine Name" required><Input name="name" required className="bg-white/5 border-white/15 text-white placeholder:text-white/40" /></Field>
        <Field label="Province" required>
          <Select name="province">
            <SelectTrigger className="bg-white/5 border-white/15 text-white"><SelectValue placeholder="Select province" /></SelectTrigger>
            <SelectContent>{PROVINCES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
          </Select>
        </Field>
        <Field label="Mine Type">
          <Select name="mine_type">
            <SelectTrigger className="bg-white/5 border-white/15 text-white"><SelectValue placeholder="Select type" /></SelectTrigger>
            <SelectContent>{MINE_TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
          </Select>
        </Field>
        <Field label="Location Description"><Input name="location" placeholder="e.g. near Carletonville" className="bg-white/5 border-white/15 text-white placeholder:text-white/40" /></Field>
        <Field label="Minerals for Sale" required full>
          <Chips options={FORM_MINERALS} selected={minerals} onToggle={toggle(setMinerals)} prefix="+ " />
        </Field>
      </Section>

      <Section title="Production & Technical">
        <Field label="Monthly Production (tonnes)"><Input name="monthly_production" type="number" min={0} className="bg-white/5 border-white/15 text-white placeholder:text-white/40" /></Field>
        <Field label="Ore Grade"><Input name="ore_grade" placeholder="e.g. 8.2 g/t Au" className="bg-white/5 border-white/15 text-white placeholder:text-white/40" /></Field>
        <Field label="Certifications & Compliance" full><Input name="certifications" placeholder="ISO 9001, EIA approved, BEE Level 4 ..." className="bg-white/5 border-white/15 text-white placeholder:text-white/40" /></Field>
        <Field label="Mine Description" full><Textarea name="description" rows={4} className="bg-white/5 border-white/15 text-white placeholder:text-white/40" /></Field>
      </Section>

      <Section title="Export & Logistics">
        <Field label="Nearest Port">
          <Select name="nearest_port">
            <SelectTrigger className="bg-white/5 border-white/15 text-white"><SelectValue placeholder="Select port" /></SelectTrigger>
            <SelectContent>{PORTS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
          </Select>
        </Field>
        <Field label="Approximate distance to port (km)"><Input name="distance_km" type="number" min={0} className="bg-white/5 border-white/15 text-white placeholder:text-white/40" /></Field>
        <Field label="Transport Mode" full><Chips options={TRANSPORT_MODES} selected={transport} onToggle={toggle(setTransport)} /></Field>
        <Field label="Currently exporting internationally?" full>
          <button
            type="button"
            aria-pressed={exporting}
            onClick={() => setExporting((v) => !v)}
            className={cn(
              "rounded-md border px-4 py-2 text-sm font-medium transition-colors",
              exporting ? "border-gold bg-gold text-navy" : "border-white/15 bg-white/5 text-white/70 hover:border-gold"
            )}
          >
            {exporting ? "Yes, we export" : "No / Not yet"}
          </button>
        </Field>
        {exporting && (
          <Field label="Annual export volume (tonnes)"><Input name="annual_export" type="number" min={0} className="bg-white/5 border-white/15 text-white placeholder:text-white/40" /></Field>
        )}
        <Field label="Preferred Shipping Terms" full><Chips options={SHIPPING_TERMS} selected={terms} onToggle={toggle(setTerms)} /></Field>
        <Field label="Invoice Currency" full><Chips options={CURRENCIES} selected={currencies} onToggle={toggle(setCurrencies)} /></Field>
      </Section>

      <div className="flex flex-col gap-2">
        <Button type="submit" disabled={submitting} className="bg-gold text-navy hover:bg-gold-light sm:w-fit">
          {submitting ? "Submitting…" : "Submit for Verification"}
        </Button>
        <p className="text-xs text-white/50">
          By submitting, you confirm all information is accurate and you are authorised to list this mine.
          Your DMPR number will be verified before the listing goes live.
        </p>
      </div>
    </form>
  )
}

export default SubmitMineForm
