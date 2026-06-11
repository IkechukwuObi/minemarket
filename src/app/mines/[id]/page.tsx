import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ShieldCheck, Globe, MapPin, FlaskConical } from "lucide-react"

import { getMine } from "@/lib/data"
import { mineTypeLabel, mineralConfig } from "@/lib/minerals"
import { calculateIntlReadiness, calculateIndicativeValue, cn, isDemoMine } from "@/lib/utils"
import { EnquiryForm } from "@/components/mines/EnquiryForm"
import { MineralTag } from "@/components/mines/MineralTag"
import { Reveal } from "@/components/marketing/Reveal"
import { Star } from "lucide-react"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const mine = await getMine(id)
  if (!mine) return { title: "Mine | OreDesk" }
  const mineral = mineralConfig(mine.mineral_types[0]).label
  const where = mine.province ? `${mine.province}, South Africa` : "South Africa"
  return {
    title: `${mine.name} — ${mineral} | OreDesk`,
    description: `${mine.name} (${mine.operator_name}) — ${mineral} listing in ${where}. View production, grade, logistics and send an enquiry on OreDesk.`,
  }
}

export default async function MineDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const mine = await getMine(id)
  if (!mine) notFound()
  const demo = isDemoMine(mine)

  const readiness = calculateIntlReadiness(mine)
  const indicative = calculateIndicativeValue(mine)
  const cfg = mineralConfig(mine.mineral_types[0])

  const details: { label: string; value: string }[] = [
    { label: "Province", value: mine.province ?? "—" },
    { label: "Mine Type", value: mineTypeLabel(mine.mine_type) },
    {
      label: "Monthly Production",
      value: mine.monthly_production_tonnes
        ? `${mine.monthly_production_tonnes.toLocaleString("en-ZA").replace(/,/g, " ")} t/mo`
        : "—",
    },
    { label: "Ore Grade", value: mine.ore_grade ?? "—" },
    { label: "Nearest Port", value: mine.nearest_port ?? "—" },
    { label: "Indicative Monthly Value", value: indicative },
  ]

  return (
    <main className="bg-obsidian text-white">
      {/* Dark cinematic header */}
      <section className="obsidian-scene grain border-b border-white/10">
        <div className="mx-auto w-full max-w-7xl px-4 py-12 animate-fadeInUp">
          <Link href="/mines" className="inline-flex items-center gap-1 text-sm text-white/55 transition-colors hover:text-gold">
            <ArrowLeft className="size-4" /> Back to Browse
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {demo && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-xs font-semibold text-amber-200"><FlaskConical className="size-3" /> Sample · Demo</span>
            )}
            {mine.featured && (
              <span className="inline-flex items-center gap-1 rounded-full border border-gold/30 bg-gold/15 px-2.5 py-0.5 text-xs font-semibold text-gold"><Star className="size-3 fill-gold text-gold" /> Featured</span>
            )}
            {mine.verification_tier !== "registered" && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                <ShieldCheck className="size-3" /> {mine.verification_tier === "fully_verified" ? "Fully Verified" : "Verified"}
              </span>
            )}
            {mine.has_international_export && (
              <span className="inline-flex items-center gap-1 rounded-full border border-blue-400/30 bg-blue-400/10 px-2.5 py-0.5 text-xs font-medium text-blue-300">
                <Globe className="size-3" /> Exports Internationally
              </span>
            )}
          </div>

          <div className="mt-4 flex items-center gap-3">
            <span className={cn("size-3 rounded-[4px]", cfg.dot)} />
            <h1 className="font-mega text-4xl leading-none text-white sm:text-6xl">{mine.name}</h1>
          </div>
          <p className="mt-3 flex items-center gap-2 text-white/60">
            {mine.operator_name}
            <MineralTag mineral={mine.mineral_types[0]} />
          </p>

          {/* Readiness */}
          <div className="mt-3 flex items-center gap-1" title={`International readiness ${readiness}/5`}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className={cn("size-4", i < readiness ? "fill-gold text-gold" : "text-white/20")} />
            ))}
            <span className="ml-1 text-xs text-white/45">International readiness {readiness}/5</span>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-4 py-10">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          {/* Left: details */}
          <div>
            {demo && (
              <Reveal>
                <div className="flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
                  <FlaskConical className="mt-0.5 size-4 shrink-0" />
                  <p>
                    This is a <span className="font-semibold">sample demo listing</span> shown while OreDesk onboards
                    its founding mines. It does not represent a real company or a live offer.
                  </p>
                </div>
              </Reveal>
            )}

            {mine.description && (
              <Reveal>
                <section className="mt-8">
                  <h2 className="font-mega text-2xl text-white sm:text-3xl">About This Mine</h2>
                  <p className="mt-3 leading-relaxed text-white/70">{mine.description}</p>
                </section>
              </Reveal>
            )}

            <Reveal>
              <section className="mt-8">
                <h2 className="font-mega text-2xl text-white sm:text-3xl">Mine Details</h2>
                <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-3">
                  {details.map((d) => (
                    <div key={d.label} className="bg-obsidian-2 p-4">
                      <dt className="text-xs uppercase tracking-wide text-white/45">{d.label}</dt>
                      <dd className="mt-1 flex items-center gap-1 font-mono text-sm font-semibold text-white">
                        {d.label === "Province" && <MapPin className="size-3.5 text-gold" />}
                        {d.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            </Reveal>

            {mine.iso_certifications.length > 0 && (
              <Reveal>
                <section className="mt-8">
                  <h2 className="font-mega text-2xl text-white sm:text-3xl">Certifications &amp; Compliance</h2>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {mine.dmpr_verified && (
                      <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">DMPR Verified</span>
                    )}
                    {mine.eia_status === "EIA Approved" && (
                      <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">EIA Approved</span>
                    )}
                    {mine.bee_level && (
                      <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/70">BEE {mine.bee_level}</span>
                    )}
                    {mine.iso_certifications.map((c) => (
                      <span key={c} className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/70">{c}</span>
                    ))}
                  </div>
                </section>
              </Reveal>
            )}
          </div>

          {/* Right: enquiry */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="ore-glow rounded-2xl border border-white/10 bg-obsidian-2 p-6">
              <h2 className="font-mega text-2xl text-white">Send Enquiry</h2>
              <p className="mt-1 text-sm text-white/55">
                {demo
                  ? "This is a sample listing — try the enquiry flow to see how OreDesk connects buyers with operators."
                  : `Get in touch with the operator of ${mine.name}.`}
              </p>
              <div className="mt-5">
                <EnquiryForm mine={mine} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
