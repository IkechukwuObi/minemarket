"use client"

import { useState } from "react"
import { toast } from "sonner"
import { FileText, Send, Paperclip, Check, ShieldCheck } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type Msg = { id: number; sender: "buyer" | "seller" | "system"; name: string; text: string; time: string }
type Doc = { name: string; kind: string; size: string }

const STATUSES = [
  { key: "active", label: "Active" },
  { key: "nda_signed", label: "NDA Signed" },
  { key: "spec_agreed", label: "Spec Agreed" },
  { key: "price_agreed", label: "Price Agreed" },
  { key: "closed", label: "Closed" },
] as const

type StatusKey = (typeof STATUSES)[number]["key"]

const INITIAL_MESSAGES: Msg[] = [
  { id: 1, sender: "system", name: "OreDesk", text: "Deal Desk introduced the buyer and operator. This room is private to both parties.", time: "Mon 09:00" },
  { id: 2, sender: "buyer", name: "Helvetia Metals AG", text: "Thanks for connecting. We're looking for ~1,000 t/mo of copper concentrate, CIF Rotterdam. Can you share a recent assay?", time: "Mon 09:14" },
  { id: 3, sender: "seller", name: "Orion Minerals (Prieska)", text: "Pleasure. Latest assay attached. We can do 1.7% Cu, FOB Port Elizabeth or CIF on agreed terms.", time: "Mon 10:02" },
]

const INITIAL_DOCS: Doc[] = [
  { name: "Prieska_Assay_May2026.pdf", kind: "Assay", size: "412 KB" },
  { name: "DMPR_Licence.pdf", kind: "Compliance", size: "1.1 MB" },
]

export function DealRoom({ id }: { id: string }) {
  const [messages, setMessages] = useState<Msg[]>(INITIAL_MESSAGES)
  const [docs] = useState<Doc[]>(INITIAL_DOCS)
  const [draft, setDraft] = useState("")
  const [status, setStatus] = useState<StatusKey>("spec_agreed")

  const statusIndex = STATUSES.findIndex((s) => s.key === status)

  function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!draft.trim()) return
    setMessages((prev) => [
      ...prev,
      { id: prev.length + 1, sender: "buyer", name: "You", text: draft.trim(), time: "Now" },
    ])
    setDraft("")
  }

  function advanceStatus() {
    const next = STATUSES[Math.min(statusIndex + 1, STATUSES.length - 1)]
    setStatus(next.key)
    setMessages((prev) => [
      ...prev,
      { id: prev.length + 1, sender: "system", name: "OreDesk", text: `Deal status updated to "${next.label}".`, time: "Now" },
    ])
    toast.success(`Deal moved to ${next.label}`)
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-white/40">Deal Room · {id}</p>
          <h1 className="font-mega text-2xl text-white">Helvetia Metals AG ↔ Prieska (Copper)</h1>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
          <ShieldCheck className="size-3" /> Verified parties
        </span>
      </div>

      {/* Status stepper */}
      <ol className="mt-5 flex flex-wrap items-center gap-2">
        {STATUSES.map((s, i) => (
          <li key={s.key} className="flex items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium",
                i < statusIndex ? "bg-emerald-500/15 text-emerald-300" : i === statusIndex ? "bg-gold text-obsidian" : "bg-white/5 text-white/50"
              )}
            >
              {i < statusIndex && <Check className="size-3" />} {s.label}
            </span>
            {i < STATUSES.length - 1 && <span className="text-white/30">→</span>}
          </li>
        ))}
      </ol>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        {/* Messages */}
        <div className="flex h-[28rem] flex-col rounded-xl border border-white/10 bg-obsidian-2">
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={cn(
                  "max-w-[80%] rounded-lg px-3 py-2 text-sm",
                  m.sender === "system"
                    ? "mx-auto bg-white/5 text-center text-xs text-white/55"
                    : m.sender === "buyer"
                      ? "ml-auto bg-gold text-obsidian"
                      : "bg-white/10 text-white/85"
                )}
              >
                {m.sender !== "system" && <p className="text-[11px] font-semibold opacity-70">{m.name}</p>}
                <p>{m.text}</p>
                {m.sender !== "system" && <p className="mt-0.5 text-[10px] opacity-50">{m.time}</p>}
              </div>
            ))}
          </div>
          <form onSubmit={send} className="flex items-center gap-2 border-t border-white/10 p-3">
            <button type="button" onClick={() => toast("File upload not wired yet")} className="text-white/40 hover:text-gold" aria-label="Attach">
              <Paperclip className="size-5" />
            </button>
            <Input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Type a message…" className="flex-1 border-white/15 bg-obsidian text-white placeholder:text-white/40" />
            <Button type="submit" size="icon" className="bg-gold text-obsidian hover:bg-gold-light"><Send className="size-4" /></Button>
          </form>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="rounded-xl border border-white/10 bg-obsidian-2 p-4">
            <h2 className="font-display font-semibold text-white">Deal Status</h2>
            <p className="mt-1 text-sm text-white/55">Current: <span className="font-medium text-white">{STATUSES[statusIndex].label}</span></p>
            <Button onClick={advanceStatus} disabled={status === "closed"} className="mt-3 w-full bg-gold text-obsidian hover:bg-gold-light">
              {status === "closed" ? "Deal closed" : `Advance to ${STATUSES[Math.min(statusIndex + 1, STATUSES.length - 1)].label}`}
            </Button>
          </div>

          <div className="rounded-xl border border-white/10 bg-obsidian-2 p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-white">Documents</h2>
              <button onClick={() => toast("File upload not wired yet")} className="text-xs font-medium text-gold hover:underline">Upload</button>
            </div>
            <ul className="mt-3 space-y-2">
              {docs.map((d) => (
                <li key={d.name} className="flex items-center gap-3 rounded-lg border border-white/10 p-2">
                  <FileText className="size-5 shrink-0 text-gold" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">{d.name}</p>
                    <p className="text-xs text-white/50">{d.kind} · {d.size}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-white/40">
            OreDesk facilitates the introduction only. Negotiate and contract directly — no commission.
          </p>
        </div>
      </div>
    </div>
  )
}

export default DealRoom
