import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { getMines } from "@/lib/data"
import {
  commodityBySlug,
  provinceBySlug,
  minesForCommodityProvince,
  supplierTitle,
  supplierDescription,
} from "@/lib/seo/landing"
import { SupplierLanding } from "@/components/seo/SupplierLanding"

type Params = Promise<{ commodity: string; province: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { commodity, province } = await params
  const c = commodityBySlug(commodity)
  const p = provinceBySlug(province)
  if (!c || !p) return { title: "Suppliers | OreDesk" }
  return { title: supplierTitle(c, p), description: supplierDescription(c, p) }
}

export default async function Page({ params }: { params: Params }) {
  const { commodity, province } = await params
  const c = commodityBySlug(commodity)
  const p = provinceBySlug(province)
  if (!c || !p) notFound()
  const mines = await getMines()
  const matched = minesForCommodityProvince(mines, c.mineralKey, p)
  return <SupplierLanding commodity={c} province={p} mines={matched} />
}
