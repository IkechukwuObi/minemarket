"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Phone, ArrowRight, CheckCircle2, XCircle, RotateCcw, Clock, MessageSquare } from "lucide-react"

import { type SampleEnquiry, type DealDeskStage } from "@/lib/sample-data"
import { updateDealDeskStatus, createDealRoom } from "@/app/actions/enquiries"
import { getDaysOpen, cn } from "@/lib/utils"

// Active funnel stages, in order.
const PIPELINE: { key: DealDeskStage; label: string; hint: string }[] = [
  { key: "pending", label: "New Lead", hint: "Awaiting first contact" },
  { key: "operator_called", label: "Operator Called", hint: "Deal Desk reached out" },
  { key: "buyer_updated", label: "Buyer Updated", hint: "Buyer briefed" },
  { key: "intro_scheduled", label: "Intro Scheduled", hint: "Meeting set" },
  { key: "connected", label: "Connected", hint: "Buyer + seller introduced" },
]
const PIPELINE_KEYS = PIPELINE.map((s) => s.key)
const LOST_STAGES: DealDeskStage[] = ["not_interested", "no_response"]

export function DealDesk({ leads: initialLeads }: { leads: SampleEnquiry[] }) {
  const [leads, setLeads] = useState<SampleEnquiry[]>(() => initialLeads.map((e) => ({ ...e })))
  const router = useRouter()

  const setStage = (id: string, stage: DealDeskStage) => {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, deal_desk_status: stage } : l)))
    // Persist to Supabase when configured (no-op otherwise).
    updateDealDeskStatus(id, stage).then((r) => {
      if (!r.ok) toast.error("Couldn't save change", { description: r.error })
    })
  }

  function advance(lead: SampleEnquiry) {
    const i = PIPELINE_KEYS.indexOf(lead.deal_desk_status)
    const next = PIPELINE_KEYS[Math.min(i + 1, PIPELINE_KEYS.length - 1)]
    setStage(lead.id, next)
    toast.success(`Moved to ${PIPELINE.find((s) => s.key === next)?.label}`, { description: lead.buyer_company })
  }
  function connect(lead: SampleEnquiry) {
    setStage(lead.id, "connected")
    toast.success("Lead connected", { description: `${lead.buyer_company} introduced to ${lead.mine_name}.` })
  }
  function markLost(lead: SampleEnquiry) {
    setStage(lead.id, "no_response")
    toast(`Marked as no response`, { description: lead.buyer_company })
  }
  function reopen(lead: SampleEnquiry) {
    setStage(lead.id, "pending")
    toast(`Reopened lead`, { description: lead.buyer_company })
  }
  async function openRoom(lead: SampleEnquiry) {
    const r = await createDealRoom(lead.id)
    if (!r.ok || !r.id) {
      toast.error("Couldn't open deal room", { description: r.error })
      return
    }
    router.push(`/deal-room/${r.id}`)
  }

  const lost = leads.filter((l) => LOST_STAGES.includes(l.deal_desk_status))
  const connected = leads.filter((l) => l.deal_desk_status === "connected").length
  const inPipeline = leads.length - connected - lost.length
  const conversion = Math.round((connected / Math.max(1, leads.length)) * 100)

  const kpis = [
    { label: "Total Leads", value: leads.length },
    { label: "In Pipeline", value: inPipeline },
    { label: "Connected", value: connected },
    { label: "Conversion", value: `${conversion}%` },
  ]

  const byStage = useMemo(() => {
    const map = new Map<DealDeskStage, SampleEnquiry[]>()
    for (const s of PIPELINE_KEYS) map.set(s, [])
    for (const l of leads) if (map.has(l.deal_desk_status)) map.get(l.deal_desk_status)!.push(l)
    return map
  }, [leads])

  return (
    <div>
      {/* KPIs */}
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-xl border border-white/10 bg-obsidian-2 p-3">
            <dt className="text-xs uppercase tracking-wide text-white/55">{k.label}</dt>
            <dd className="mt-0.5 font-mega text-xl text-gold">{k.value}</dd>
          </div>
        ))}
      </dl>

      {/* Pipeline kanban */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
        {PIPELINE.map((stage) => {
          const cards = byStage.get(stage.key) ?? []
          return (
            <div key={stage.key} className="rounded-xl border border-white/10 bg-obsidian-2 p-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">{stage.label}</h3>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs font-medium text-white/70">{cards.length}</span>
              </div>
              <p className="mt-0.5 text-[11px] text-white/40">{stage.hint}</p>

              <div className="mt-3 space-y-2">
                {cards.length === 0 && <p className="py-4 text-center text-xs text-white/30">—</p>}
                {cards.map((lead) => {
                  const days = getDaysOpen(lead.enquired_at)
                  const isConnected = lead.deal_desk_status === "connected"
                  return (
                    <div key={lead.id} className="rounded-lg border border-white/10 bg-obsidian p-3">
                      <p className="text-sm font-semibold text-white">{lead.buyer_company}</p>
                      <p className="text-xs text-white/55">{lead.buyer_name} · {lead.country}</p>
                      <p className="mt-1 text-xs text-white/80">
                        {lead.mineral} · {lead.volume.toLocaleString("en-ZA").replace(/,/g, " ")}t
                      </p>
                      <p className="text-xs text-white/50">→ {lead.mine_name}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className={cn("inline-flex items-center gap-1 text-[11px]", days > 3 && !isConnected ? "text-ember" : "text-white/40")}>
                          <Clock className="size-3" /> {days}d open
                        </span>
                      </div>

                      {/* Actions */}
                      <div className="mt-2 flex flex-wrap gap-1">
                        {isConnected ? (
                          <button onClick={() => reopen(lead)} className="inline-flex items-center gap-1 rounded border border-white/15 px-2 py-1 text-[11px] text-white/60 hover:bg-white/5">
                            <RotateCcw className="size-3" /> Reopen
                          </button>
                        ) : (
                          <>
                            <button onClick={() => advance(lead)} className="inline-flex items-center gap-1 rounded bg-gold px-2 py-1 text-[11px] font-medium text-obsidian hover:bg-gold-light" title="Advance to next stage">
                              {lead.deal_desk_status === "pending" ? <><Phone className="size-3" /> Call</> : <><ArrowRight className="size-3" /> Advance</>}
                            </button>
                            <button onClick={() => connect(lead)} className="inline-flex items-center gap-1 rounded bg-emerald-500/90 px-2 py-1 text-[11px] font-medium text-white hover:bg-emerald-500">
                              <CheckCircle2 className="size-3" /> Connect
                            </button>
                            <button onClick={() => markLost(lead)} className="inline-flex items-center gap-1 rounded border border-white/15 px-2 py-1 text-[11px] text-white/60 hover:bg-white/5">
                              <XCircle className="size-3" /> Lost
                            </button>
                          </>
                        )}
                      </div>
                      <button
                        onClick={() => openRoom(lead)}
                        className="mt-1 inline-flex w-full items-center justify-center gap-1 rounded border border-white/15 px-2 py-1 text-[11px] font-medium text-white/80 hover:bg-white/5 hover:text-white"
                      >
                        <MessageSquare className="size-3" /> Deal Room
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {/* Closed / lost */}
      {lost.length > 0 && (
        <div className="mt-6">
          <h3 className="text-sm font-semibold text-white/60">Closed / No Response ({lost.length})</h3>
          <ul className="mt-2 space-y-2">
            {lost.map((lead) => (
              <li key={lead.id} className="flex items-center justify-between rounded-lg border border-white/10 bg-obsidian-2 px-4 py-2 text-sm">
                <span className="text-white/70">
                  <span className="font-medium text-white">{lead.buyer_company}</span> · {lead.mineral} {lead.volume.toLocaleString("en-ZA").replace(/,/g, " ")}t → {lead.mine_name}
                </span>
                <button onClick={() => reopen(lead)} className="inline-flex items-center gap-1 text-xs text-gold hover:underline">
                  <RotateCcw className="size-3" /> Reopen
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default DealDesk
