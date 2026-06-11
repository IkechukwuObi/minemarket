import Link from "next/link"
import { ShieldCheck, ArrowRight, MapPin } from "lucide-react"

import type { Mine } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { MineCard } from "@/components/mines/MineCard"
import { MineralDot } from "@/components/mines/MineralTag"
import { Reveal } from "@/components/marketing/Reveal"
import {
  type SeoCommodity,
  COMMODITIES,
  PROVINCE_SLUGS,
  supplierH1,
  supplierIntro,
  supplierFaq,
} from "@/lib/seo/landing"

export function SupplierLanding({
  commodity,
  province,
  mines,
}: {
  commodity: SeoCommodity
  province?: string
  mines: Mine[]
}) {
  const faq = supplierFaq(commodity, province)
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  }

  return (
    <main className="bg-obsidian text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />

      {/* Hero */}
      <section className="obsidian-scene">
        <div className="mx-auto w-full max-w-7xl px-4 py-16">
          {/* Breadcrumb */}
          <nav className="flex flex-wrap items-center gap-1 text-xs text-white/45">
            <Link href="/" className="hover:text-gold">Home</Link>
            <span>/</span>
            <Link href="/suppliers" className="hover:text-gold">Suppliers</Link>
            <span>/</span>
            <Link href={`/suppliers/${commodity.slug}`} className="hover:text-gold">{commodity.label}</Link>
            {province && (
              <>
                <span>/</span>
                <span className="text-white/70">{province}</span>
              </>
            )}
          </nav>

          {/* Header */}
          <Reveal>
            <div className="mt-4 flex items-center gap-3">
              <MineralDot mineral={commodity.mineralKey} />
              <h1 className="font-mega text-4xl leading-tight text-white sm:text-5xl">{supplierH1(commodity, province)}</h1>
            </div>
            <p className="mt-4 max-w-3xl text-white/70">{supplierIntro(commodity, province)}</p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild className="rounded-full bg-gold text-navy hover:bg-gold-light">
                <Link href="/mines">Browse all listings</Link>
              </Button>
              <Button asChild variant="outline" className="rounded-full border-white/25 bg-white/5 text-white hover:bg-white/10">
                <Link href="/submit-mine">List your {commodity.label.toLowerCase()} mine — free trial</Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Listings */}
      <section className="border-t border-white/10 bg-obsidian">
        <div className="mx-auto w-full max-w-7xl px-4 py-16">
          <Reveal>
            <h2 className="font-mega text-3xl text-white sm:text-4xl">
              {mines.length > 0
                ? `${mines.length} verified ${commodity.label.toLowerCase()} ${mines.length === 1 ? "listing" : "listings"}${province ? ` in ${province}` : ""}`
                : `Verified ${commodity.label.toLowerCase()} listings${province ? ` in ${province}` : ""}`}
            </h2>
          </Reveal>

          {mines.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {mines.map((m, i) => (
                <Reveal key={m.id} delay={(i % 3) * 0.08}>
                  <MineCard mine={m} />
                </Reveal>
              ))}
            </div>
          ) : (
            <Reveal>
              <div className="mt-8 rounded-2xl border border-dashed border-white/15 bg-obsidian-2 p-8 text-center">
                <ShieldCheck className="mx-auto size-8 text-gold" />
                <p className="mt-3 font-semibold text-white">
                  Be the first verified {commodity.label.toLowerCase()} supplier{province ? ` in ${province}` : ""}
                </p>
                <p className="mx-auto mt-1 max-w-md text-sm text-white/55">
                  OreDesk is onboarding founding mines now. List your operation free during the founding period and
                  get in front of buyers actively sourcing {commodity.product.toLowerCase()}.
                </p>
                <Button asChild className="mt-5 rounded-full bg-gold text-navy hover:bg-gold-light">
                  <Link href="/submit-mine">List your mine</Link>
                </Button>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* Market context */}
      <section className="border-t border-white/10 bg-obsidian-2 topo">
        <div className="mx-auto w-full max-w-7xl px-4 py-16">
          <div className="grid gap-6 lg:grid-cols-3">
            <Reveal>
              <div className="ore-glow h-full rounded-2xl border border-white/10 bg-obsidian p-6">
                <h3 className="font-display font-semibold text-white">Typical grade</h3>
                <p className="mt-2 text-sm text-white/60">{commodity.grade}</p>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <div className="ore-glow h-full rounded-2xl border border-white/10 bg-obsidian p-6">
                <h3 className="font-display font-semibold text-white">Indicative pricing</h3>
                <p className="mt-2 text-sm text-white/60">
                  Quoted {commodity.unit}. See live benchmarks on{" "}
                  <Link href="/market-pulse" className="font-medium text-gold hover:underline">Market Pulse</Link>.
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.16}>
              <div className="ore-glow h-full rounded-2xl border border-white/10 bg-obsidian p-6">
                <h3 className="font-display font-semibold text-white">Verification</h3>
                <p className="mt-2 text-sm text-white/60">
                  Every operator is screened before listing — reducing the scam and time-waster risk in informal trade.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-white/10 bg-obsidian">
        <div className="mx-auto w-full max-w-7xl px-4 py-16">
          <Reveal>
            <h2 className="font-mega text-3xl text-white sm:text-4xl">Frequently asked questions</h2>
          </Reveal>
          <dl className="mt-8 divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-obsidian-2">
            {faq.map((f) => (
              <div key={f.q} className="p-6">
                <dt className="font-display font-semibold text-white">{f.q}</dt>
                <dd className="mt-2 text-sm text-white/60">{f.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Internal links for crawl depth */}
      <section className="border-t border-white/10 bg-obsidian-2">
        <div className="mx-auto w-full max-w-7xl px-4 py-16">
          {province ? (
            <>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-white/45">
                {commodity.label} suppliers by province
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {PROVINCE_SLUGS.map((p) => (
                  <Link
                    key={p.slug}
                    href={`/suppliers/${commodity.slug}/${p.slug}`}
                    className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-white/70 hover:border-gold hover:text-white"
                  >
                    <MapPin className="size-3" /> {p.name}
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-white/45">
                {commodity.label} suppliers by province
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {PROVINCE_SLUGS.map((p) => (
                  <Link
                    key={p.slug}
                    href={`/suppliers/${commodity.slug}/${p.slug}`}
                    className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-white/70 hover:border-gold hover:text-white"
                  >
                    <MapPin className="size-3" /> {p.name}
                  </Link>
                ))}
              </div>
            </>
          )}

          <h3 className="mt-8 text-sm font-semibold uppercase tracking-wide text-white/45">Other commodities</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {COMMODITIES.filter((c) => c.slug !== commodity.slug).map((c) => (
              <Link
                key={c.slug}
                href={`/suppliers/${c.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-white/70 hover:border-gold hover:text-white"
              >
                <MineralDot mineral={c.mineralKey} /> {c.label}
                <ArrowRight className="size-3" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

export default SupplierLanding
