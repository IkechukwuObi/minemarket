import type { Metadata } from "next"
import { ShieldCheck, TrendingUp, Globe, BadgePercent, Clock, Headset } from "lucide-react"

import { WaitlistForm } from "@/components/marketing/WaitlistForm"
import { Reveal } from "@/components/marketing/Reveal"
import { HeroVideo } from "@/components/marketing/HeroVideo"

export const metadata: Metadata = {
  title: "Founding Mines — List Free | OreDesk",
  description:
    "Join OreDesk's Founding Mines programme. List your South African mine free during the founding period, get verified, and reach buyers actively sourcing your minerals.",
}

const BENEFITS = [
  { icon: BadgePercent, title: "Free founding period", body: "List and stay live free while we onboard our founding cohort. 0% commission on the deals you make." },
  { icon: ShieldCheck, title: "Verified Founding Member badge", body: "Get the trust signal buyers look for — and stand out as an early, credible operator." },
  { icon: Globe, title: "Multi-channel reach", body: "Your listing is promoted across the channels buyers use, not buried in a static directory." },
  { icon: TrendingUp, title: "Digital Presence Report", body: "See exactly how much demand your listing attracts — views, enquiries and buyer reach." },
  { icon: Headset, title: "Concierge onboarding", body: "We verify and set up your listing with you, personally. No forms-and-silence." },
  { icon: Clock, title: "Get in early", body: "Founding members shape the platform and get first access to serious buyer enquiries." },
]

export default function FoundingMinesPage() {
  return (
    <main className="flex flex-1 flex-col bg-obsidian text-white">
      <section className="relative isolate overflow-hidden obsidian-scene grain">
        <HeroVideo src="/hero-mine-2.mp4" />
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 lg:grid-cols-[1.1fr_1fr] lg:py-24">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Founding Mines Programme</p>
            <h1 className="font-mega mt-4 max-w-xl text-4xl leading-tight text-white sm:text-6xl">
              List your mine free. Get seen by serious buyers.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/70">
              OreDesk is onboarding its first cohort of verified South African mines. Join as a Founding Member,
              list free during the founding period, and reach buyers and investors actively sourcing your minerals.
            </p>
            <ul className="mt-6 space-y-2 text-white/75">
              <li className="flex items-center gap-2"><ShieldCheck className="size-4 text-gold" /> Verified, trust-first marketplace</li>
              <li className="flex items-center gap-2"><BadgePercent className="size-4 text-gold" /> 0% commission, no broker markup</li>
              <li className="flex items-center gap-2"><Globe className="size-4 text-gold" /> Domestic and international buyer demand</li>
            </ul>
          </Reveal>

          <Reveal delay={0.12}>
            <div className="glass-dark rounded-2xl p-6">
              <h2 className="font-display text-xl font-bold text-white">Join the founding list</h2>
              <p className="mt-1 text-sm text-white/70">Takes 20 seconds. We&apos;ll reach out personally.</p>
              <div className="mt-5">
                <WaitlistForm defaultRole="operator" dark />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-white/10 bg-obsidian-2 topo">
        <div className="mx-auto w-full max-w-7xl px-4 py-16">
          <Reveal>
            <h2 className="font-mega text-3xl text-white sm:text-4xl">What founding members get</h2>
          </Reveal>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {BENEFITS.map((b, i) => (
              <Reveal key={b.title} delay={(i % 3) * 0.08}>
                <div className="ore-glow h-full rounded-2xl border border-white/10 bg-obsidian p-6">
                  <div className="ore-fill flex size-11 items-center justify-center rounded-xl text-obsidian">
                    <b.icon className="size-5" />
                  </div>
                  <h3 className="mt-4 font-display font-semibold text-white">{b.title}</h3>
                  <p className="mt-2 text-sm text-white/60">{b.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
