import Link from "next/link"
import { Search, ShieldCheck, Send, Handshake, Globe, PhoneCall, BarChart3 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Reveal } from "@/components/marketing/Reveal"

export const metadata = { title: "About | OreDesk" }

const STATS = [
  { value: "Onboarding", label: "Founding mines" },
  { value: "0%", label: "Listing commission" },
  { value: "9", label: "Provinces covered" },
  { value: "All SA", label: "Minerals" },
]

const STEPS = [
  { icon: Search, title: "Discover", body: "Browse verified, DMPR-licensed SA mine operators. Filter by mineral, province, grade, volume, and export capability." },
  { icon: ShieldCheck, title: "Verify", body: "Every listing is cross-referenced against the DMPR licence register before it goes live. No unregistered operations, no unverified claims." },
  { icon: Send, title: "Connect", body: "Send a structured enquiry directly to the operator. Our team helps facilitate the introduction." },
  { icon: Handshake, title: "Deal", body: "OreDesk facilitates the introduction. You take it from there, no commission, no broker, no middleman markup." },
]

const REASONS = [
  { icon: Globe, title: "Global Visibility", body: "Get discovered by qualified domestic and international buyers actively sourcing SA minerals." },
  { icon: PhoneCall, title: "We Help You Connect", body: "We help facilitate introductions so serious buyers reach you directly." },
  { icon: BarChart3, title: "Track Your Performance", body: "See enquiry volume, response rates and listing strength from your dashboard." },
]

export default function AboutPage() {
  return (
    <main className="flex flex-1 flex-col bg-obsidian text-white">
      {/* Hero */}
      <section className="obsidian-scene grain border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-20 animate-fadeInUp">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">About OreDesk</p>
          <h1 className="font-mega mt-3 max-w-4xl text-5xl leading-tight text-white sm:text-6xl">
            Built for South Africa&apos;s mineral heartbeat
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-white/70">
            OreDesk exists because South Africa&apos;s mines deserve better than
            word-of-mouth introductions and broker markups. We built the platform the
            industry was missing.
          </p>
          <dl className="mt-12 grid grid-cols-2 gap-6 border-t border-white/10 pt-8 sm:grid-cols-4">
            {STATS.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.06}>
                <div>
                  <dt className="font-mega text-3xl text-gold sm:text-4xl">{s.value}</dt>
                  <dd className="mt-1 text-sm text-white/55">{s.label}</dd>
                </div>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      {/* Problem */}
      <section className="bg-obsidian">
        <div className="mx-auto w-full max-w-7xl px-4 py-16">
          <Reveal>
            <h2 className="font-mega text-4xl text-white sm:text-5xl">The problem we couldn&apos;t ignore</h2>
            <p className="mt-5 max-w-3xl leading-relaxed text-white/70">
              South Africa is home to over 80% of the world&apos;s platinum, more chrome and
              manganese than almost anywhere on earth, and a mining sector that touches the
              lives of millions. Yet until OreDesk, a buyer looking for a verified chrome
              mine in Limpopo, or a manganese operator trying to reach an international offtake
              buyer, had only two options: a broker charging 5-8% of every tonne, or hoping the
              right name came up at a conference. We built OreDesk to change that.
            </p>
          </Reveal>
        </div>
      </section>

      {/* How we work */}
      <section className="border-y border-white/10 bg-obsidian-2 topo">
        <div className="mx-auto max-w-7xl px-4 py-16">
          <Reveal>
            <h2 className="font-mega text-4xl text-white sm:text-5xl">How we work</h2>
          </Reveal>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.08}>
                <div className="ore-glow h-full rounded-2xl border border-white/10 bg-obsidian p-6">
                  <div className="ore-fill flex size-12 items-center justify-center rounded-xl text-obsidian">
                    <s.icon className="size-5" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold text-white">
                    <span className="text-gold">Step {i + 1}</span> · {s.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/60">{s.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Why register */}
      <section className="bg-obsidian">
        <div className="mx-auto w-full max-w-7xl px-4 py-16">
          <Reveal>
            <h2 className="font-mega text-4xl text-white sm:text-5xl">Why register your mine?</h2>
          </Reveal>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {REASONS.map((r, i) => (
              <Reveal key={r.title} delay={i * 0.08}>
                <div className="ore-glow h-full rounded-2xl border border-white/10 bg-obsidian-2 p-6">
                  <r.icon className="size-6 text-gold" />
                  <h3 className="mt-4 font-display text-lg font-semibold text-white">{r.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/60">{r.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.1}>
            <div className="mt-10 flex flex-wrap gap-4">
              <Button asChild className="bg-gold text-navy hover:bg-gold-light">
                <Link href="/submit-mine">List Your Mine</Link>
              </Button>
              <Button asChild variant="outline" className="border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white">
                <Link href="/mines">Browse Mines</Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  )
}
