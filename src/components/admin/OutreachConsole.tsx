"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { AlertTriangle, Upload, UserPlus, Ban } from "lucide-react"

import { cn } from "@/lib/utils"
import { PROVINCES, MINERALS } from "@/lib/minerals"
import { SEQUENCES } from "@/lib/outreach/templates"
import { renderEmail, renderShortMessage } from "@/lib/outreach/render"
import type { Prospect, ProspectStatus, SuppressionEntry } from "@/lib/outreach/data"
import {
  addProspect,
  importProspects,
  setProspectStatus,
  suppressEmail,
  type ProspectInput,
} from "@/app/actions/outreach"
import { sendNextStep, sendToNewProspects } from "@/app/actions/send"
import { Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const STATUSES: ProspectStatus[] = ["new", "in_sequence", "replied", "meeting", "converted", "unqualified", "suppressed"]
const STATUS_STYLE: Record<string, string> = {
  new: "bg-white/10 text-white/70",
  in_sequence: "bg-blue-500/15 text-blue-300",
  replied: "bg-amber-500/15 text-amber-300",
  meeting: "bg-purple-500/15 text-purple-300",
  converted: "bg-emerald-500/15 text-emerald-300",
  unqualified: "bg-white/5 text-white/40",
  suppressed: "bg-red-500/15 text-red-300",
}

export function OutreachConsole({
  prospects,
  suppression,
  ready,
  resendReady,
}: {
  prospects: Prospect[]
  suppression: SuppressionEntry[]
  ready: boolean
  resendReady: boolean
}) {
  const router = useRouter()

  const stats = useMemo(() => {
    const by = (s: ProspectStatus) => prospects.filter((p) => p.status === s).length
    return {
      total: prospects.length,
      new: by("new"),
      inSequence: by("in_sequence"),
      replied: by("replied"),
      converted: by("converted"),
    }
  }, [prospects])

  return (
    <div>
      {!ready && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-200">
          <AlertTriangle className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-semibold">Outreach tables not migrated yet.</p>
            <p className="mt-0.5">Apply <code>supabase/migrations/005_outreach.sql</code> in the Supabase SQL editor, then refresh. Until then, saving prospects will fail (the pitch preview below still works).</p>
          </div>
        </div>
      )}

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: "Total Prospects", value: stats.total },
          { label: "New", value: stats.new },
          { label: "In Sequence", value: stats.inSequence },
          { label: "Replied", value: stats.replied },
          { label: "Converted", value: stats.converted },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-white/10 bg-obsidian-2 p-3">
            <dt className="text-xs uppercase tracking-wide text-white/55">{s.label}</dt>
            <dd className="mt-0.5 font-mega text-xl text-gold">{s.value}</dd>
          </div>
        ))}
      </dl>

      <Tabs defaultValue="pipeline" className="mt-6">
        <TabsList className="flex-wrap border border-white/10 bg-obsidian-2 text-white/60">
          <TabsTrigger value="pipeline" className="text-white/60 hover:text-white data-[state=active]:bg-gold data-[state=active]:text-obsidian">Pipeline ({prospects.length})</TabsTrigger>
          <TabsTrigger value="add" className="text-white/60 hover:text-white data-[state=active]:bg-gold data-[state=active]:text-obsidian">Add &amp; Import</TabsTrigger>
          <TabsTrigger value="preview" className="text-white/60 hover:text-white data-[state=active]:bg-gold data-[state=active]:text-obsidian">Pitch Preview</TabsTrigger>
          <TabsTrigger value="suppression" className="text-white/60 hover:text-white data-[state=active]:bg-gold data-[state=active]:text-obsidian">Suppression ({suppression.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="pipeline" className="mt-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-white/50">
              {resendReady
                ? "Sending is live — email provider configured."
                : "Sending disabled — add Gmail (GMAIL_USER + GMAIL_APP_PASSWORD) or Resend keys to .env.local."}
            </p>
            <SendBatchButton resendReady={resendReady} onDone={() => router.refresh()} />
          </div>
          <ProspectTable prospects={prospects} resendReady={resendReady} onChange={() => router.refresh()} />
        </TabsContent>

        <TabsContent value="add" className="mt-4">
          <AddImport ready={ready} onDone={() => router.refresh()} />
        </TabsContent>

        <TabsContent value="preview" className="mt-4">
          <PitchPreview prospects={prospects} />
        </TabsContent>

        <TabsContent value="suppression" className="mt-4">
          <Suppression suppression={suppression} onDone={() => router.refresh()} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

// ---------------- Batch send ----------------
function SendBatchButton({ resendReady, onDone }: { resendReady: boolean; onDone: () => void }) {
  const [busy, setBusy] = useState(false)
  async function run() {
    setBusy(true)
    const r = await sendToNewProspects(15)
    setBusy(false)
    if (!r.ok) { toast.error("Batch send failed", { description: r.error }); return }
    toast.success(`Sent ${r.sent}`, { description: r.failed ? `${r.failed} failed/skipped.` : "Step 1 sent to new prospects." })
    onDone()
  }
  return (
    <Button onClick={run} disabled={busy || !resendReady} size="sm" className="gap-1 bg-gold text-obsidian hover:bg-gold-light">
      <Send className="size-4" /> {busy ? "Sending…" : "Send step 1 to New (max 15)"}
    </Button>
  )
}

// ---------------- Pipeline table ----------------
function ProspectTable({
  prospects,
  resendReady,
  onChange,
}: {
  prospects: Prospect[]
  resendReady: boolean
  onChange: () => void
}) {
  const [sendingId, setSendingId] = useState<string | null>(null)

  if (prospects.length === 0) {
    return <div className="rounded-xl border border-dashed border-white/15 p-12 text-center text-white/50">No prospects yet — add or import some in the next tab.</div>
  }
  async function change(id: string, status: ProspectStatus) {
    const r = await setProspectStatus(id, status)
    if (!r.ok) { toast.error("Update failed", { description: r.error }); return }
    toast.success("Status updated")
    onChange()
  }
  async function send(id: string) {
    setSendingId(id)
    const r = await sendNextStep(id)
    setSendingId(null)
    if (!r.ok) { toast.error("Send failed", { description: r.error }); return }
    if (r.done) toast("Sequence already complete for this prospect.")
    else if (r.manual) toast(`Next step is a ${r.channel} task — logged for you to do manually.`)
    else toast.success(`Sent step ${r.step}.`)
    onChange()
  }
  return (
    <div className="overflow-x-auto rounded-xl border border-white/10 bg-obsidian-2">
      <Table>
        <TableHeader>
          <TableRow className="border-white/10 hover:bg-transparent">
            <TableHead className="text-white/40">Company</TableHead>
            <TableHead className="text-white/40">Contact</TableHead>
            <TableHead className="text-white/40">Commodities</TableHead>
            <TableHead className="text-white/40">Province</TableHead>
            <TableHead className="text-white/40">Segment</TableHead>
            <TableHead className="text-white/40">Status</TableHead>
            <TableHead className="text-right text-white/40">Send</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {prospects.map((p) => (
            <TableRow key={p.id} className="border-white/10 hover:bg-white/5">
              <TableCell className="font-medium text-white">{p.company_name}</TableCell>
              <TableCell className="text-white/70">{[p.contact_name, p.email].filter(Boolean).join(" · ") || "—"}</TableCell>
              <TableCell className="text-white/70">{p.commodities.join(", ") || "—"}</TableCell>
              <TableCell className="text-white/70">{p.province ?? "—"}</TableCell>
              <TableCell className="capitalize text-white/70">{p.segment} · T{p.tier}</TableCell>
              <TableCell>
                <Select value={p.status} onValueChange={(v) => change(p.id, v as ProspectStatus)}>
                  <SelectTrigger className={cn("h-7 w-36 text-xs", STATUS_STYLE[p.status])}><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => <SelectItem key={s} value={s} className="text-xs capitalize">{s.replace("_", " ")}</SelectItem>)}
                  </SelectContent>
                </Select>
              </TableCell>
              <TableCell className="text-right">
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1 border-white/15 bg-transparent text-white/80 hover:bg-white/5 hover:text-white"
                  disabled={!resendReady || !p.email || p.status === "suppressed" || sendingId === p.id}
                  onClick={() => send(p.id)}
                  title={!p.email ? "No email" : !resendReady ? "Configure Resend to send" : "Send next sequence step"}
                >
                  <Send className="size-3.5" /> {sendingId === p.id ? "…" : "Next"}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

// ---------------- Add & Import ----------------
function AddImport({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const [minerals, setMinerals] = useState<string[]>([])
  const [segment, setSegment] = useState<"operator" | "buyer" | "investor">("operator")
  const [province, setProvince] = useState("")
  const [tier, setTier] = useState("2")
  const [csv, setCsv] = useState("")
  const [busy, setBusy] = useState(false)

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    setBusy(true)
    const input: ProspectInput = {
      company_name: String(fd.get("company_name") ?? ""),
      contact_name: fd.get("contact_name") ? String(fd.get("contact_name")) : undefined,
      email: fd.get("email") ? String(fd.get("email")) : undefined,
      phone: fd.get("phone") ? String(fd.get("phone")) : undefined,
      province: province || undefined,
      commodities: minerals,
      segment,
      tier: Number(tier),
      source: fd.get("source") ? String(fd.get("source")) : undefined,
      lawful_basis: fd.get("lawful_basis") ? String(fd.get("lawful_basis")) : undefined,
    }
    const r = await addProspect(input)
    setBusy(false)
    if (!r.ok) { toast.error("Couldn't add prospect", { description: r.error }); return }
    toast.success(r.inserted ? "Prospect added" : "Skipped (duplicate or suppressed)")
    form.reset(); setMinerals([]); setProvince(""); onDone()
  }

  async function runImport() {
    const lines = csv.trim().split(/\r?\n/).filter(Boolean)
    if (lines.length < 2) { toast.error("Paste a header row + at least one data row."); return }
    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase())
    const rows: ProspectInput[] = lines.slice(1).map((line) => {
      const cells = line.split(",")
      const get = (h: string) => { const i = headers.indexOf(h); return i >= 0 ? (cells[i] ?? "").trim() : "" }
      return {
        company_name: get("company_name"),
        contact_name: get("contact_name") || undefined,
        email: get("email") || undefined,
        phone: get("phone") || undefined,
        province: get("province") || undefined,
        commodities: get("commodities") ? get("commodities").split(/[;|]/).map((c) => c.trim()).filter(Boolean) : [],
        source: get("source") || undefined,
        segment,
        tier: Number(tier),
        lawful_basis: "Public business directory (POPIA legitimate interest, B2B)",
      }
    }).filter((r) => r.company_name)
    setBusy(true)
    const r = await importProspects(rows)
    setBusy(false)
    if (!r.ok) { toast.error("Import failed", { description: r.error }); return }
    toast.success(`Imported ${r.inserted}`, { description: `Skipped ${r.skippedExisting} existing, ${r.skippedSuppressed} suppressed.` })
    setCsv(""); onDone()
  }

  const toggle = (v: string) => setMinerals((p) => (p.includes(v) ? p.filter((x) => x !== v) : [...p, v]))

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Manual add */}
      <form onSubmit={add} className="rounded-xl border border-white/10 bg-obsidian-2 p-5">
        <h3 className="flex items-center gap-2 font-semibold text-white"><UserPlus className="size-4 text-gold" /> Add a prospect</h3>
        <div className="mt-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Segment">
              <Select value={segment} onValueChange={(v) => setSegment(v as "operator" | "buyer" | "investor")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="operator">Operator (mine)</SelectItem>
                  <SelectItem value="buyer">Buyer</SelectItem>
                  <SelectItem value="investor">Investor</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Tier">
              <Select value={tier} onValueChange={setTier}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="1">T1 — Major</SelectItem><SelectItem value="2">T2 — Mid/Junior</SelectItem><SelectItem value="3">T3 — Small/Emerging</SelectItem></SelectContent>
              </Select>
            </Field>
          </div>
          <Field label="Company / Operator *"><Input name="company_name" required /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Contact name"><Input name="contact_name" /></Field>
            <Field label="Email"><Input name="email" type="email" /></Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Phone"><Input name="phone" /></Field>
            <Field label="Province">
              <Select value={province} onValueChange={setProvince}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>{PROVINCES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
          </div>
          <Field label="Commodities">
            <div className="flex flex-wrap gap-1.5">
              {MINERALS.map((m) => (
                <button type="button" key={m.key} onClick={() => toggle(m.label)} className={cn("rounded-full border px-2.5 py-0.5 text-xs", minerals.includes(m.label) ? "border-gold bg-gold text-obsidian" : "border-white/15 bg-transparent text-white/70 hover:bg-white/5")}>{m.label}</button>
              ))}
            </div>
          </Field>
          <Field label="Source"><Input name="source" placeholder="e.g. DMRE SAMRAD, company website" /></Field>
          <Field label="Lawful basis (POPIA)"><Input name="lawful_basis" placeholder="e.g. Public register, B2B legitimate interest" /></Field>
        </div>
        <Button type="submit" disabled={busy || !ready} className="mt-4 bg-gold text-obsidian hover:bg-gold-light">Add prospect</Button>
      </form>

      {/* CSV import */}
      <div className="rounded-xl border border-white/10 bg-obsidian-2 p-5">
        <h3 className="flex items-center gap-2 font-semibold text-white"><Upload className="size-4 text-gold" /> Bulk import (CSV)</h3>
        <p className="mt-1 text-xs text-white/55">Header row required. Columns: <code>company_name,contact_name,email,phone,province,commodities,source</code> (commodities separated by <code>;</code>). Imported as <strong>{segment}</strong> / <strong>T{tier}</strong>. Dedupes against existing + suppression.</p>
        <Textarea value={csv} onChange={(e) => setCsv(e.target.value)} rows={10} className="mt-3 font-mono text-xs" placeholder={"company_name,contact_name,email,phone,province,commodities,source\nKalahari Manganese,Jane Op,jane@kal.co.za,+27..,Northern Cape,Manganese,DMRE SAMRAD"} />
        <Button onClick={runImport} disabled={busy || !ready} className="mt-3 bg-gold text-obsidian hover:bg-gold-light">Import</Button>
      </div>
    </div>
  )
}

// ---------------- Pitch Preview ----------------
function PitchPreview({ prospects }: { prospects: Prospect[] }) {
  const [seqKey, setSeqKey] = useState(SEQUENCES[0].key)
  const [prospectId, setProspectId] = useState<string>("sample")
  const seq = SEQUENCES.find((s) => s.key === seqKey)!
  const p = prospects.find((x) => x.id === prospectId)

  const commodity = p?.commodities?.[0] || "chrome"
  const tokens: Record<string, string> = {
    contact_name: p?.contact_name || "there",
    company_name: p?.company_name || "your company",
    commodity,
    sender_name: "Your Name",
    sender_title: "Partnerships, OreDesk",
    sender_phone: "+27 00 000 0000",
    sender_email: "you@yourdomain.co.za",
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        <Select value={seqKey} onValueChange={setSeqKey}>
          <SelectTrigger className="w-64"><SelectValue /></SelectTrigger>
          <SelectContent>{SEQUENCES.map((s) => <SelectItem key={s.key} value={s.key}>{s.name}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={prospectId} onValueChange={setProspectId}>
          <SelectTrigger className="w-64"><SelectValue placeholder="Personalize for…" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="sample">Sample data</SelectItem>
            {prospects.slice(0, 50).map((x) => <SelectItem key={x.id} value={x.id}>{x.company_name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="mt-5 space-y-4">
        {seq.steps.map((step) => {
          const isEmail = step.channel === "email"
          const r = isEmail ? renderEmail(step, tokens) : { subject: "", body: renderShortMessage(step, tokens) }
          return (
            <div key={step.order} className="rounded-xl border border-white/10 bg-obsidian-2 p-4">
              <div className="flex items-center gap-2 text-xs text-white/50">
                <span className="rounded-full bg-gold/15 px-2 py-0.5 font-medium text-gold">Day {step.dayOffset}</span>
                <span className="uppercase">{step.channel}</span>
              </div>
              {isEmail && <p className="mt-2 font-semibold text-white">{r.subject}</p>}
              <pre className="mt-2 whitespace-pre-wrap font-sans text-sm text-white/80">{r.body}</pre>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ---------------- Suppression ----------------
function Suppression({ suppression, onDone }: { suppression: SuppressionEntry[]; onDone: () => void }) {
  const [email, setEmail] = useState("")
  const [busy, setBusy] = useState(false)
  async function add() {
    if (!email.trim()) return
    setBusy(true)
    const r = await suppressEmail(email, "manual")
    setBusy(false)
    if (!r.ok) { toast.error("Failed", { description: r.error }); return }
    toast.success("Added to suppression list")
    setEmail(""); onDone()
  }
  return (
    <div className="max-w-2xl">
      <div className="flex items-end gap-2">
        <div className="flex-1">
          <Label>Suppress an email (permanent opt-out)</Label>
          <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="someone@company.co.za" className="mt-1.5" />
        </div>
        <Button onClick={add} disabled={busy} variant="outline" className="gap-1 border-white/15 bg-transparent text-white/80 hover:bg-white/5 hover:text-white"><Ban className="size-4" /> Suppress</Button>
      </div>
      <ul className="mt-4 divide-y divide-white/10 rounded-xl border border-white/10 bg-obsidian-2">
        {suppression.length === 0 && <li className="px-4 py-3 text-sm text-white/50">No suppressed contacts.</li>}
        {suppression.map((s, i) => (
          <li key={i} className="flex items-center justify-between px-4 py-2 text-sm">
            <span className="text-white/80">{s.email}</span>
            <span className="text-xs text-white/40">{s.reason}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><Label>{label}</Label>{children}</div>
}

export default OutreachConsole
