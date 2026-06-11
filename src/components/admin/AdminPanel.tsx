"use client"

import { useRouter } from "next/navigation"
import { toast } from "sonner"

import type { Mine, MineStatusEnum } from "@/lib/types"
import { type SampleEnquiry } from "@/lib/sample-data"
import { DealDesk } from "@/components/admin/DealDesk"
import { setMineStatus } from "@/app/actions/mines"
import { mineTypeLabel } from "@/lib/minerals"
import { MineralDot } from "@/components/mines/MineralTag"
import { formatDate, cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const DEAL_DESK_LABELS: Record<string, string> = {
  pending: "Pending",
  operator_called: "Operator called",
  buyer_updated: "Buyer updated",
  intro_scheduled: "Intro scheduled",
  connected: "Connected",
  not_interested: "Not interested",
  no_response: "No response",
}

const STATUS_STYLES: Record<string, string> = {
  unread: "bg-amber-500/15 text-amber-300",
  read: "bg-blue-500/15 text-blue-300",
  responded: "bg-emerald-500/15 text-emerald-300",
}

function EmptyTab({ label }: { label: string }) {
  return (
    <div className="rounded-xl border border-dashed border-white/15 p-12 text-center text-white/50">
      {label}
    </div>
  )
}

export function AdminPanel({
  mines,
  enquiries,
}: {
  mines: Mine[]
  enquiries: SampleEnquiry[]
}) {
  const router = useRouter()
  const approved = mines.filter((m) => m.status === "approved")
  const pending = mines.filter((m) => m.status === "pending")
  const rejected = mines.filter((m) => m.status === "rejected")
  const newEnquiries = enquiries.filter((e) => e.status === "unread").length

  async function act(id: string, status: MineStatusEnum, label: string) {
    const r = await setMineStatus(id, status)
    if (!r.ok) {
      toast.error("Action failed", { description: r.error })
      return
    }
    toast.success(label)
    router.refresh()
  }

  const stats = [
    { label: "Pending Review", value: pending.length },
    { label: "Approved Mines", value: approved.length },
    { label: "Rejected", value: rejected.length },
    { label: "New Enquiries", value: newEnquiries },
  ]

  return (
    <div>
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-white/10 bg-obsidian-2 p-4">
            <dt className="text-sm text-white/55">{s.label}</dt>
            <dd className="mt-1 font-mega text-2xl text-gold">{s.value}</dd>
          </div>
        ))}
      </dl>

      <Tabs defaultValue="pending" className="mt-8">
        <TabsList className="flex-wrap border border-white/10 bg-obsidian-2 text-white/60">
          <TabsTrigger value="pending" className="text-white/60 hover:text-white data-[state=active]:bg-gold data-[state=active]:text-obsidian">Pending ({pending.length})</TabsTrigger>
          <TabsTrigger value="approved" className="text-white/60 hover:text-white data-[state=active]:bg-gold data-[state=active]:text-obsidian">Approved ({approved.length})</TabsTrigger>
          <TabsTrigger value="rejected" className="text-white/60 hover:text-white data-[state=active]:bg-gold data-[state=active]:text-obsidian">Rejected ({rejected.length})</TabsTrigger>
          <TabsTrigger value="enquiries" className="text-white/60 hover:text-white data-[state=active]:bg-gold data-[state=active]:text-obsidian">Enquiries ({enquiries.length})</TabsTrigger>
          <TabsTrigger value="dealdesk" className="text-white/60 hover:text-white data-[state=active]:bg-gold data-[state=active]:text-obsidian">Deal Desk</TabsTrigger>
          <TabsTrigger value="tenders" className="text-white/60 hover:text-white data-[state=active]:bg-gold data-[state=active]:text-obsidian">Tenders (0)</TabsTrigger>
          <TabsTrigger value="insights" className="text-white/60 hover:text-white data-[state=active]:bg-gold data-[state=active]:text-obsidian">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-4">
          {pending.length === 0 ? (
            <EmptyTab label="No pending listings." />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-white/10 bg-obsidian-2">
              <Table>
                <TableHeader>
                  <TableRow className="border-white/10 hover:bg-transparent">
                    <TableHead className="text-white/40">Mine</TableHead>
                    <TableHead className="text-white/40">Operator</TableHead>
                    <TableHead className="text-white/40">Mineral</TableHead>
                    <TableHead className="text-white/40">Province</TableHead>
                    <TableHead className="text-white/40">DMPR</TableHead>
                    <TableHead className="text-white/40">Submitted</TableHead>
                    <TableHead className="text-right text-white/40">Review</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pending.map((m) => (
                    <TableRow key={m.id} className="border-white/10 hover:bg-white/5">
                      <TableCell className="font-medium text-white">{m.name}</TableCell>
                      <TableCell className="text-white/70">{m.operator_name}</TableCell>
                      <TableCell><MineralDot mineral={m.mineral_types[0]} withLabel label={m.mineral_types[0]} /></TableCell>
                      <TableCell className="text-white/70">{m.province}</TableCell>
                      <TableCell className="text-white/70">{m.dmpr_number ?? "—"}</TableCell>
                      <TableCell className="text-white/55">{formatDate(m.created_at)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button size="sm" className="bg-emerald-500/90 text-white hover:bg-emerald-500" onClick={() => act(m.id, "approved", `Approved ${m.name}`)}>
                            Approve
                          </Button>
                          <Button size="sm" variant="outline" className="border-white/15 bg-transparent text-white/80 hover:bg-white/5 hover:text-white" onClick={() => act(m.id, "rejected", `Rejected ${m.name}`)}>
                            Reject
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        <TabsContent value="approved" className="mt-4">
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-obsidian-2">
            <Table>
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-transparent">
                  <TableHead className="text-white/40">Mine</TableHead>
                  <TableHead className="text-white/40">Operator</TableHead>
                  <TableHead className="text-white/40">Mineral</TableHead>
                  <TableHead className="text-white/40">Province</TableHead>
                  <TableHead className="text-white/40">Type</TableHead>
                  <TableHead className="text-right text-white/40">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {approved.map((m) => (
                  <TableRow key={m.id} className="border-white/10 hover:bg-white/5">
                    <TableCell className="font-medium text-white">{m.name}</TableCell>
                    <TableCell className="text-white/70">{m.operator_name}</TableCell>
                    <TableCell><MineralDot mineral={m.mineral_types[0]} withLabel label={m.mineral_types[0]} /></TableCell>
                    <TableCell className="text-white/70">{m.province}</TableCell>
                    <TableCell className="text-white/70">{mineTypeLabel(m.mine_type)}</TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="outline" className="border-white/15 bg-transparent text-white/80 hover:bg-white/5 hover:text-white" onClick={() => act(m.id, "rejected", `Suspended ${m.name}`)}>
                        Suspend
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="rejected" className="mt-4">
          {rejected.length === 0 ? (
            <EmptyTab label="No rejected listings." />
          ) : (
            <ul className="space-y-2">
              {rejected.map((m) => (
                <li key={m.id} className="flex items-center justify-between rounded-lg border border-white/10 bg-obsidian-2 px-4 py-2 text-sm">
                  <span className="text-white/70">
                    <span className="font-medium text-white">{m.name}</span> · {m.operator_name} · {m.mineral_types[0]}
                  </span>
                  <Button size="sm" variant="outline" className="border-white/15 bg-transparent text-white/80 hover:bg-white/5 hover:text-white" onClick={() => act(m.id, "approved", `Re-approved ${m.name}`)}>
                    Re-approve
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="enquiries" className="mt-4">
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-obsidian-2">
            <Table>
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-transparent">
                  <TableHead className="text-white/40">Buyer</TableHead>
                  <TableHead className="text-white/40">Company</TableHead>
                  <TableHead className="text-white/40">Mineral</TableHead>
                  <TableHead className="text-right text-white/40">Volume (t)</TableHead>
                  <TableHead className="text-white/40">Country</TableHead>
                  <TableHead className="text-white/40">Deal Desk</TableHead>
                  <TableHead className="text-white/40">Status</TableHead>
                  <TableHead className="text-white/40">Received</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {enquiries.map((e) => (
                  <TableRow key={e.id} className="border-white/10 hover:bg-white/5">
                    <TableCell className="font-medium text-white">{e.buyer_name}</TableCell>
                    <TableCell className="text-white/70">{e.buyer_company}</TableCell>
                    <TableCell className="text-white/80">{e.mineral}</TableCell>
                    <TableCell className="text-right text-white/80">{e.volume.toLocaleString("en-ZA").replace(/,/g, " ")}</TableCell>
                    <TableCell className="text-white/70">{e.country}</TableCell>
                    <TableCell className="text-white/70">{DEAL_DESK_LABELS[e.deal_desk_status]}</TableCell>
                    <TableCell>
                      <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium capitalize", STATUS_STYLES[e.status])}>
                        {e.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-white/55">{formatDate(e.enquired_at)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="dealdesk" className="mt-4">
          <DealDesk leads={enquiries} />
        </TabsContent>
        <TabsContent value="tenders" className="mt-4">
          <EmptyTab label="No tenders posted yet." />
        </TabsContent>
        <TabsContent value="insights" className="mt-4">
          <EmptyTab label="Manage industry videos and updates here." />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default AdminPanel
