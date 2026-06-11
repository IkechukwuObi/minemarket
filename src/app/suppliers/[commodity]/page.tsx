import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { getMines } from "@/lib/data"
import {
  commodityBySlug,
  minesForCommodity,
  supplierTitle,
  supplierDescription,
} from "@/lib/seo/landing"
import { SupplierLanding } from "@/components/seo/SupplierLanding"

type Params = Promise<{ commodity: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { commodity } = await params
  const c = commodityBySlug(commodity)
  if (!c) return { title: "Suppliers | OreDesk" }
  return { title: supplierTitle(c), description: supplierDescription(c) }
}

export default async function Page({ params }: { params: Params }) {
  const { commodity } = await params
  const c = commodityBySlug(commodity)
  if (!c) notFound()
  const mines = await getMines()
  const matched = minesForCommodity(mines, c.mineralKey)
  return <SupplierLanding commodity={c} mines={matched} />
}
