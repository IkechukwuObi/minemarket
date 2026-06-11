"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Bell, Trash2 } from "lucide-react"

import { MINERALS, PROVINCES } from "@/lib/minerals"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type Alert = {
  id: number
  commodity: string
  province: string
  minQty: string
}

let nextId = 1

export default function DashboardAlertsPage() {
  const [commodity, setCommodity] = useState("any")
  const [province, setProvince] = useState("any")
  const [minQty, setMinQty] = useState("")
  const [alerts, setAlerts] = useState<Alert[]>([
    { id: 0, commodity: "Chrome", province: "Limpopo", minQty: "5000" },
  ])

  function addAlert() {
    setAlerts((prev) => [
      ...prev,
      {
        id: nextId++,
        commodity: commodity === "any" ? "Any commodity" : commodity,
        province: province === "any" ? "Any province" : province,
        minQty,
      },
    ])
    setMinQty("")
    toast.success("Alert created", { description: "You'll be notified of matching new listings and tenders." })
  }

  function removeAlert(id: number) {
    setAlerts((prev) => prev.filter((a) => a.id !== id))
  }

  return (
    <div>
      <h1 className="font-mega text-3xl text-white">Commodity Alerts</h1>
      <p className="mt-1 text-white/60">
        Get notified when new listings or tenders match your interests.
      </p>

      {/* Create */}
      <div className="mt-6 rounded-xl border border-white/10 bg-obsidian-2 p-5">
        <h2 className="font-display font-semibold text-white">New Alert</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label className="text-white/55">Commodity</Label>
            <Select value={commodity} onValueChange={setCommodity}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any commodity</SelectItem>
                {MINERALS.map((m) => (
                  <SelectItem key={m.key} value={m.label}>
                    <span className="inline-flex items-center gap-2">
                      <span className={`size-2 rounded-[2px] ${m.dot}`} />
                      {m.label}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-white/55">Province</Label>
            <Select value={province} onValueChange={setProvince}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any province</SelectItem>
                {PROVINCES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-white/55">Min Quantity (t/mo)</Label>
            <Input type="number" min={0} value={minQty} onChange={(e) => setMinQty(e.target.value)} placeholder="e.g. 5000" />
          </div>
        </div>
        <Button onClick={addAlert} className="mt-4 bg-gold text-obsidian hover:bg-gold-light">Create Alert</Button>
      </div>

      {/* List */}
      <div className="mt-6">
        <h2 className="font-display font-semibold text-white">Your Alerts</h2>
        {alerts.length === 0 ? (
          <div className="mt-3 rounded-xl border border-dashed border-white/15 p-8 text-center text-white/60">
            No alerts yet. Create one above.
          </div>
        ) : (
          <ul className="mt-3 space-y-2">
            {alerts.map((a) => (
              <li key={a.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-obsidian-2 px-4 py-3">
                <div className="flex items-center gap-3">
                  <Bell className="size-4 text-gold" />
                  <span className="text-sm text-white/80">
                    <span className="font-medium text-white">{a.commodity}</span> · {a.province}
                    {a.minQty ? ` · ≥ ${Number(a.minQty).toLocaleString("en-ZA").replace(/,/g, " ")} t/mo` : ""}
                  </span>
                </div>
                <button onClick={() => removeAlert(a.id)} className="text-white/40 hover:text-red-400" aria-label="Delete alert">
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
