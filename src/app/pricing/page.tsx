import Link from "next/link"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Reveal } from "@/components/marketing/Reveal"
import { PRICING_TIERS } from "@/lib/pricing"

export const metadata = { title: "Pricing | OreDesk" }

const FAQ = [
  { q: "Do you take commission on deals?", a: "No. OreDesk is a discovery and connection platform. Transactions happen directly between buyer and seller, off-platform. We never take a cut of the tonnage." },
  { q: "How do operators pay?", a: "South African operators pay in ZAR via PayFast. International buyers and operators can pay in USD via Stripe." },
  { q: "Is buyer access free?", a: "Yes. Browsing verified mines and sending enquiries is free for verified buyers. Paid tiers are for operators who want more visibility." },
]

export default function PricingPage() {
  return (
    <main className="flex flex-1 flex-col bg-obsidian text-white">
      {/* Hero */}
      <section className="obsidian-scene grain border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-16 text-center animate-fadeInUp">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Pricing</p>
          <h1 className="font-mega mt-3 text-5xl text-white sm:text-6xl">Simple, transparent pricing</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-white/70">
            Get listed for free, or upgrade for more visibility and lead flow. No commission,
            ever. You keep 100% of every deal.
          </p>
        </div>
      </section>

      <section className="bg-obsidian">
        <div className="mx-auto w-full max-w-7xl px-4 py-16">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PRICING_TIERS.map((t, i) => (
              <Reveal key={t.id} delay={(i % 4) * 0.06}>
                <div
                  className={cn(
                    "flex h-full flex-col rounded-2xl border p-6",
                    t.highlight
                      ? "border-gold/60 bg-obsidian-2 ore-glow ring-1 ring-gold/40"
                      : "border-white/10 bg-obsidian-2"
                  )}
                >
                  {t.highlight && (
                    <span className="mb-2 w-fit rounded-full border border-gold/30 bg-gold/15 px-2.5 py-0.5 text-xs font-semibold text-gold">
                      Most popular
                    </span>
                  )}
                  <h2 className="font-display text-lg font-semibold text-white">{t.name}</h2>
                  <p className="mt-1 text-sm text-white/55">{t.tagline}</p>
                  <p className="mt-4">
                    <span className="font-mega text-4xl text-white">{t.price}</span>
                    <span className="text-sm text-white/45">{t.cadence}</span>
                  </p>
                  <ul className="mt-5 flex-1 space-y-2 text-sm text-white/70">
                    {t.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-gold" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Button
                    asChild
                    className={cn(
                      "mt-6",
                      t.highlight
                        ? "bg-gold text-navy hover:bg-gold-light"
                        : "border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white"
                    )}
                    variant={t.highlight ? "default" : "outline"}
                  >
                    <Link href={t.id === "private_network" ? "/about" : "/submit-mine"}>
                      {t.id === "private_network" ? "Contact Sales" : "Get Started"}
                    </Link>
                  </Button>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-white/10 bg-obsidian-2 topo">
        <div className="mx-auto w-full max-w-3xl px-4 py-16">
          <Reveal>
            <h2 className="font-mega text-3xl text-white sm:text-4xl">Frequently asked questions</h2>
          </Reveal>
          <dl className="mt-8 space-y-5">
            {FAQ.map((f, i) => (
              <Reveal key={f.q} delay={i * 0.06}>
                <div className="rounded-2xl border border-white/10 bg-obsidian p-5">
                  <dt className="font-display font-semibold text-white">{f.q}</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-white/65">{f.a}</dd>
                </div>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>
    </main>
  )
}
