"use client"

import { useEffect, useState } from "react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
  Cell,
} from "recharts"

const NAVY = "#1A2E4A"
const GOLD = "#C49A1A"

/** Render children only after mount so recharts' ResponsiveContainer can
 *  measure real dimensions (avoids the width(-1)/height(-1) prerender warning). */
function ChartFrame({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return (
    <div className="h-72 w-full">
      {mounted ? (
        <ResponsiveContainer width="100%" height="100%">
          {children as React.ReactElement}
        </ResponsiveContainer>
      ) : null}
    </div>
  )
}

export function SupplyByCommodityChart({
  data,
}: {
  data: { commodity: string; listings: number }[]
}) {
  return (
    <ChartFrame>
      <BarChart data={data} layout="vertical" margin={{ left: 12, right: 16 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
        <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
        <YAxis type="category" dataKey="commodity" width={90} tick={{ fontSize: 12 }} />
        <Tooltip cursor={{ fill: "rgba(26,46,74,0.06)" }} />
        <Bar dataKey="listings" name="Active Listings" fill={NAVY} radius={[0, 4, 4, 0]} />
      </BarChart>
    </ChartFrame>
  )
}

export function SupplyVsDemandChart({
  data,
}: {
  data: { commodity: string; supply: number; demand: number }[]
}) {
  return (
    <ChartFrame>
      <BarChart data={data} margin={{ left: 4, right: 8 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis dataKey="commodity" tick={{ fontSize: 12 }} />
        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
        <Tooltip cursor={{ fill: "rgba(26,46,74,0.06)" }} />
        <Legend />
        <Bar dataKey="supply" name="Supply (Listings)" fill={NAVY} radius={[4, 4, 0, 0]} />
        <Bar dataKey="demand" name="Demand (Enquiries)" radius={[4, 4, 0, 0]}>
          {data.map((d, i) => (
            <Cell key={i} fill={d.demand > d.supply ? "#dc2626" : GOLD} />
          ))}
        </Bar>
      </BarChart>
    </ChartFrame>
  )
}
