import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"

import { Reveal } from "@/components/marketing/Reveal"
import { mineralConfig } from "@/lib/minerals"
import { minePhotoByCommodity } from "@/lib/mine-photos"
import { COMMODITIES } from "@/lib/seo/landing"

/** Image-led, editorial explore-by-commodity grid — a full-bleed real specimen
 *  photo per card with the commodity set in heavy display type. */
export function CommodityShowcase() {
  return (
    <section className="bg-obsidian">
      <div className="mx-auto w-full max-w-7xl px-6 py-24 sm:px-8">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.4em] text-gold">The deposit</p>
              <h2 className="font-mega mt-3 text-5xl text-white sm:text-6xl">Explore by commodity</h2>
              <p className="mt-4 max-w-xl text-lg text-white/60">
                South Africa leads the world in these minerals. Find verified suppliers in each.
              </p>
            </div>
            <Link
              href="/suppliers"
              className="group inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-gold"
            >
              All suppliers
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {COMMODITIES.map((c, i) => {
            const cfg = mineralConfig(c.mineralKey)
            return (
              <Reveal key={c.slug} delay={(i % 4) * 0.07}>
                <Link
                  href={`/suppliers/${c.slug}`}
                  className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-2xl border border-white/10"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={minePhotoByCommodity(cfg.key)}
                    alt={`${c.label} mining operation`}
                    className="absolute inset-0 size-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-transparent" />
                  <span className={`absolute inset-x-0 top-0 h-1 ${cfg.dot}`} />

                  <div className="relative p-5">
                    <h3 className="font-mega text-3xl leading-none text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
                      {c.label}
                    </h3>
                    <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-gold transition-transform duration-300 group-hover:translate-x-1">
                      View suppliers <ArrowUpRight className="size-4" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default CommodityShowcase
