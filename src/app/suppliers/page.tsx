import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { getMines } from "@/lib/data"
import { COMMODITIES, minesForCommodity } from "@/lib/seo/landing"
import { mineralConfig } from "@/lib/minerals"
import { Reveal } from "@/components/marketing/Reveal"
import { HeroVideo } from "@/components/marketing/HeroVideo"

export const metadata: Metadata = {
  title: "Verified Mineral Suppliers in South Africa | OreDesk",
  description:
    "Find verified mineral suppliers in South Africa by commodity and province — chrome, manganese, coal, iron ore, gold, PGMs, copper and diamonds. Source directly through OreDesk's verified B2B mining marketplace.",
}

export default async function SuppliersHub() {
  const mines = await getMines()
  return (
    <main className="bg-obsidian text-white">
      <section className="relative isolate overflow-hidden obsidian-scene">
        <HeroVideo />
        <div className="mx-auto w-full max-w-7xl px-4 py-16">
          <Reveal>
            <h1 className="font-mega text-4xl leading-tight text-white sm:text-5xl">Verified Mineral Suppliers in South Africa</h1>
            <p className="mt-4 max-w-3xl text-white/70">
              Browse verified South African mine operators by commodity. Every listed operator is screened before it
              appears, so buyers can source directly with less scam and time-waster risk. Choose a commodity to see
              suppliers and filter by province.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {COMMODITIES.map((c, i) => {
              const cfg = mineralConfig(c.mineralKey)
              const count = minesForCommodity(mines, c.mineralKey).length
              return (
                <Reveal key={c.slug} delay={(i % 3) * 0.06}>
                  <Link
                    href={`/suppliers/${c.slug}`}
                    className="ore-glow group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-obsidian-2 p-5"
                  >
                    <span className={`absolute inset-x-0 top-0 h-1 ${cfg.dot}`} />
                    <div className="flex items-center gap-2">
                      <span className={`size-2.5 rounded-[3px] ${cfg.dot}`} />
                      <h2 className="font-display text-lg font-semibold text-white">{c.product} Suppliers</h2>
                    </div>
                    <p className="mt-2 line-clamp-3 text-sm text-white/50">{c.blurb}</p>
                    <div className="mt-4 flex items-center justify-between text-sm">
                      <span className="text-white/45">
                        {count > 0 ? `${count} listing${count === 1 ? "" : "s"}` : "Founding mines onboarding"}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-white/60 transition-colors group-hover:text-gold">
                        View <ArrowUpRight className="size-3.5" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>
    </main>
  )
}
