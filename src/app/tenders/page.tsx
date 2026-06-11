import Link from "next/link"
import { FileText, Users, Handshake, Clock, MapPin, Rocket } from "lucide-react"

import { Button } from "@/components/ui/button"
import { getTenders } from "@/lib/data"
import { formatDate } from "@/lib/utils"
import { MineralTag } from "@/components/mines/MineralTag"
import { Reveal } from "@/components/marketing/Reveal"

export const metadata = { title: "Tender Board | OreDesk" }

const STEPS = [
  { icon: FileText, title: "Post Your Requirement", body: "Buyers submit a procurement tender with commodity, quantity, specs and deadline." },
  { icon: Users, title: "Verified Producers Respond", body: "Registered SA mine operators submit competitive supply offers directly to your tender." },
  { icon: Handshake, title: "OreDesk Facilitates", body: "We introduce buyer and seller. You negotiate and close the deal directly, with no commission." },
]

function tonnes(n: number | null) {
  return n ? n.toLocaleString("en-ZA").replace(/,/g, " ") : "-"
}

export default async function TendersPage() {
  const tenders = await getTenders()
  const hasTenders = tenders.length > 0

  return (
    <main className="bg-obsidian text-white">
      {/* Hero */}
      <section className="obsidian-scene grain border-b border-white/10">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 animate-fadeInUp">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/15 px-3 py-1 text-xs font-semibold text-gold">
                <Rocket className="size-3" /> Launching soon
              </span>
              <h1 className="font-mega mt-3 text-5xl text-white sm:text-6xl">Tender Board</h1>
              <p className="mt-3 max-w-2xl text-white/70">
                Buyers will post mineral procurement requirements and registered SA producers
                will respond with supply offers. We are building the founding list of mines now.
              </p>
            </div>
            <div className="flex gap-3">
              <Button asChild className="bg-gold text-navy hover:bg-gold-light">
                <Link href="/founding-mines">Join the Founding List</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-4 py-12">
        <div className="grid gap-6 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.08}>
              <div className="ore-glow h-full rounded-2xl border border-white/10 bg-obsidian-2 p-6">
                <div className="ore-fill flex size-11 items-center justify-center rounded-xl text-obsidian">
                  <s.icon className="size-5" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-white"><span className="text-gold">{i + 1}</span> · {s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{s.body}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-white/10 bg-obsidian-2 p-5 text-sm text-white/70">
          <strong className="text-white">Verified Buyer Badge:</strong> Buyers are manually verified by the OreDesk
          team before their tenders go live. This ensures only serious procurement requirements are listed.
        </div>

        <section className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-mega text-3xl text-white sm:text-4xl">Open procurement tenders</h2>
          </div>

          {!hasTenders ? (
            <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-white/20 bg-obsidian-2 p-12 text-center">
              <Rocket className="size-8 text-gold" />
              <h3 className="mt-3 font-display text-lg font-semibold text-white">The Tender Board is launching soon</h3>
              <p className="mt-2 max-w-md text-sm text-white/60">
                We are onboarding founding mine operators ahead of launch. Join the founding
                list to be among the first producers notified when buyer tenders go live.
              </p>
              <Button asChild className="mt-5 bg-gold text-navy hover:bg-gold-light">
                <Link href="/founding-mines">Join the Founding List</Link>
              </Button>
            </div>
          ) : (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {tenders.map((t) => (
                <div key={t.id} className="ore-glow rounded-2xl border border-white/10 bg-obsidian-2 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-white/45">{t.reference_number}</span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 text-xs font-semibold capitalize text-emerald-300">
                      {t.status?.replace("_", " ")}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-semibold text-white">{t.title}</h3>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {t.commodity_type && <MineralTag mineral={t.commodity_type} />}
                    <span className="text-sm text-white/70">
                      {tonnes(t.quantity)} {t.quantity_unit ?? "t"}{t.frequency ? ` · ${t.frequency}` : ""}
                    </span>
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-white/10 pt-3 text-xs">
                    <div>
                      <dt className="text-white/45">Delivery</dt>
                      <dd className="mt-0.5 font-medium text-white">{t.delivery_terms ?? "-"}{t.destination_country ? ` · ${t.destination_country}` : ""}</dd>
                    </div>
                    <div>
                      <dt className="flex items-center gap-1 text-white/45"><Clock className="size-3" /> Closes</dt>
                      <dd className="mt-0.5 font-medium text-white">{t.closing_date ? formatDate(t.closing_date) : "Open"}</dd>
                    </div>
                    <div>
                      <dt className="flex items-center gap-1 text-white/45"><MapPin className="size-3" /> Destination</dt>
                      <dd className="mt-0.5 font-medium capitalize text-white">{t.destination_type ?? "-"}</dd>
                    </div>
                    <div>
                      <dt className="text-white/45">Offers</dt>
                      <dd className="mt-0.5 font-medium text-white">{t.responses_count}</dd>
                    </div>
                  </dl>
                  <Button asChild size="sm" variant="outline" className="mt-4 w-full border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white">
                    <Link href="/founding-mines">Respond to Tender</Link>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
