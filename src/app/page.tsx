import Link from "next/link"
import { Search, ShieldCheck, Send, ArrowRight } from "lucide-react"

import { MineCard } from "@/components/mines/MineCard"
import { WaitlistForm } from "@/components/marketing/WaitlistForm"
import { Hero } from "@/components/marketing/Hero"
import { Reveal } from "@/components/marketing/Reveal"
import { CommodityShowcase } from "@/components/marketing/CommodityShowcase"
import { SCENE_PHOTOS } from "@/lib/mine-scenes"
import { PLATFORM_STATS } from "@/lib/sample-data"
import { getMines } from "@/lib/data"

const STEPS = [
  { icon: Search, title: "Browse & Filter", body: "Search verified mines by mineral, province, production volume and export readiness." },
  { icon: ShieldCheck, title: "Verified Listings", body: "Every operator is screened before it goes live. No unregistered operations, no time-wasters." },
  { icon: Send, title: "Send an Enquiry", body: "Contact the operator directly through a structured, accountable enquiry flow." },
]

export default async function Home() {
  const mines = await getMines()
  const featured = (mines.filter((m) => m.featured).length ? mines.filter((m) => m.featured) : mines).slice(0, 3)

  return (
    <main className="flex flex-1 flex-col bg-obsidian text-white">
      <Hero />

      {/* Positioning stat band */}
      <section className="border-b border-white/10 bg-obsidian-2 topo">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 py-16 sm:grid-cols-4 sm:px-8">
          {PLATFORM_STATS.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.06}>
              <div>
                <div className="font-mega text-4xl text-gold sm:text-5xl">{s.value}</div>
                <div className="mt-2 text-sm text-white/55">{s.label}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Explore by commodity — real specimen photography */}
      <CommodityShowcase />

      {/* Cinematic trust band — front loader working an ore face into a haul truck */}
      <section className="relative isolate overflow-hidden">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-cover bg-center bg-fixed"
          style={{ backgroundImage: `url(${SCENE_PHOTOS.loader})` }}
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-obsidian via-obsidian/75 to-obsidian/40" />
        <div className="mx-auto max-w-7xl px-6 py-32 sm:px-8 sm:py-44">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.4em] text-gold">Built for the trade</p>
            <h2 className="font-mega mt-5 max-w-[15ch] text-5xl leading-[0.9] text-white sm:text-7xl">
              Mineral supply you can <span className="ore-text">actually trust</span>
            </h2>
            <p className="mt-7 max-w-2xl text-lg leading-relaxed text-white/80">
              Every operator is verified before it lists — mining right, compliance and production checked.
              No brokers, no markup, no time-wasters. Just screened supply, straight from the source.
            </p>
          </Reveal>
        </div>
      </section>

      {/* How it works — light band for contrast */}
      <section className="border-y border-black/10 bg-sand text-charcoal">
        <div className="mx-auto max-w-7xl px-6 py-28 sm:px-8">
          <Reveal>
            <h2 className="text-center font-mega text-5xl text-navy sm:text-6xl">How OreDesk works</h2>
            <p className="mx-auto mt-4 max-w-xl text-center text-lg text-charcoal/65">A transparent process connecting mineral buyers with verified operators.</p>
          </Reveal>
          <div className="mt-14 grid gap-6 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.1}>
                <div className="card-hover h-full rounded-2xl border border-black/10 bg-white p-7 shadow-sm">
                  <div className="ore-fill flex size-12 items-center justify-center rounded-xl text-obsidian">
                    <s.icon className="size-6" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold text-navy">
                    <span className="text-gold-dark">{i + 1}.</span> {s.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal/70">{s.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Sample listings */}
      <section className="bg-obsidian">
        <div className="mx-auto w-full max-w-7xl px-6 py-28 sm:px-8">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.4em] text-gold">On the floor</p>
                <h2 className="font-mega mt-3 text-5xl text-white sm:text-6xl">Sample listings</h2>
                <p className="mt-4 max-w-xl text-lg text-white/60">Illustrative listings while we onboard our founding mines.</p>
              </div>
              <Link href="/mines" className="group hidden shrink-0 items-center gap-2 text-sm font-semibold text-gold sm:inline-flex">
                Browse all <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((m, i) => (
              <Reveal key={m.id} delay={i * 0.08}>
                <MineCard mine={m} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Founding members */}
      <section className="border-t border-white/10 bg-obsidian px-6 py-28 sm:px-8">
        <div className="obsidian-scene grain relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-white/10">
          <div className="relative grid gap-10 px-6 py-16 sm:px-12 lg:grid-cols-[1.1fr_1fr]">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Founding Members</p>
              <h2 className="font-mega mt-3 text-4xl leading-tight text-white sm:text-5xl">Get in early. Shape SA&apos;s verified mining marketplace.</h2>
              <p className="mt-4 max-w-xl text-white/65">
                We are onboarding our founding cohort now. Mines list free during the founding period; buyers and
                investors get first access to verified supply and deal flow. Join the list and we will reach out personally.
              </p>
              <ul className="mt-6 space-y-2 text-white/75">
                <li className="flex items-center gap-2"><ShieldCheck className="size-4 text-gold" /> Verified, trust-first, no broker markup</li>
                <li className="flex items-center gap-2"><Send className="size-4 text-gold" /> Direct buyer to operator introductions</li>
              </ul>
            </Reveal>
            <Reveal delay={0.12}>
              <div className="glass-dark rounded-2xl p-6">
                <WaitlistForm dark />
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </main>
  )
}
