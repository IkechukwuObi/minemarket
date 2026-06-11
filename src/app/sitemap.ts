import type { MetadataRoute } from "next"

import { getMines } from "@/lib/data"
import { allSupplierPaths } from "@/lib/seo/landing"

function base() {
  return (process.env.NEXT_PUBLIC_APP_URL || "https://mine-market-two.vercel.app").trim().replace(/\/$/, "")
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const b = base()
  const staticPaths = [
    "",
    "/mines",
    "/tenders",
    "/market-pulse",
    "/insights",
    "/about",
    "/pricing",
    "/founding-mines",
    "/submit-mine",
    "/auth/register",
  ]
  const entries: MetadataRoute.Sitemap = staticPaths.map((p) => ({
    url: b + (p || "/"),
    changeFrequency: "weekly",
    priority: p === "" ? 1 : 0.7,
  }))

  // Programmatic supplier pages (includes /suppliers hub).
  for (const p of allSupplierPaths()) {
    entries.push({ url: b + p, changeFrequency: "weekly", priority: 0.6 })
  }

  // Individual listings.
  try {
    const mines = await getMines()
    for (const m of mines) {
      entries.push({ url: `${b}/mines/${m.id}`, changeFrequency: "weekly", priority: 0.5 })
    }
  } catch {
    // sitemap still valid without listing detail pages
  }

  return entries
}
