import { PlayCircle, ArrowRight } from "lucide-react"

import { Reveal } from "@/components/marketing/Reveal"

export const metadata = { title: "Industry Insights | OreDesk" }

const VIDEOS = [
  { tag: "Gold", title: "Inside South Africa's Deep Gold Mines", body: "An underground look at the engineering and human effort behind SA's legendary gold operations." },
  { tag: "Chrome", title: "Chrome Mining in the Bushveld Complex", body: "The Bushveld Igneous Complex holds over 70% of the world's known chrome reserves. Here's how it's mined." },
  { tag: "Platinum", title: "Platinum, SA's Most Valuable Export", body: "From reef to refinery, the journey of South African platinum group metals." },
  { tag: "Coal", title: "The Future of SA Coal Mining", body: "How South Africa's coal sector is adapting to global energy transition pressures." },
  { tag: "Manganese", title: "Manganese, The Unsung Hero of Steel", body: "South Africa holds over a third of the world's manganese reserves. This is its story." },
  { tag: "Diamonds", title: "Diamond Mining in the Northern Cape", body: "From the Kimberley Hole to modern open-cast operations, SA diamonds through a modern lens." },
]

const UPDATES = [
  { category: "Regulation", date: "May 2026", title: "DMPR's New Digital Cadastral System: What Mine Operators Need to Know", body: "The Department of Mineral and Petroleum Resources has launched a new digital cadastral platform that changes how prospecting and mining rights are tracked and allocated." },
  { category: "Market", date: "May 2026", title: "SA Chrome and Manganese Demand Surges as China Secures Offtake Agreements", body: "Long-term offtake agreements are reshaping how South African producers plan capacity and pricing." },
  { category: "Trade", date: "Apr 2026", title: "EU Carbon Border Adjustment Mechanism: What SA Exporters Must Prepare For", body: "CBAM reporting obligations are tightening, exporters of carbon-intensive commodities should prepare now." },
  { category: "Technology", date: "Apr 2026", title: "How Digital Platforms Are Transforming Mineral Procurement in Africa", body: "Verified directories and digital deal desks are cutting out broker markups across the continent." },
]

export default function InsightsPage() {
  return (
    <main className="bg-obsidian text-white">
      {/* Featured hero */}
      <section className="obsidian-scene grain border-b border-white/10">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 animate-fadeInUp">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Featured</span>
          <h1 className="font-mega mt-3 text-4xl text-white sm:text-5xl">South Africa&apos;s mining sector, an overview</h1>
          <p className="mt-4 max-w-2xl text-lg text-white/70">
            South Africa is home to some of the world&apos;s most significant mineral reserves.
            This is the industry OreDesk was built to serve.
          </p>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-4 py-12">
        {/* Videos */}
        <section>
          <Reveal>
            <h2 className="font-mega text-3xl text-white sm:text-4xl">Mining industry videos</h2>
            <p className="mt-3 text-white/55">Curated footage and insights from South Africa&apos;s mining sector.</p>
          </Reveal>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {VIDEOS.map((v, i) => (
              <Reveal key={v.title} delay={(i % 3) * 0.06}>
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(v.title + " South Africa")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ore-glow group block h-full overflow-hidden rounded-2xl border border-white/10 bg-obsidian-2"
                >
                  <div className="relative flex aspect-video items-center justify-center bg-obsidian text-white/80">
                    <PlayCircle className="size-12 transition-colors group-hover:text-gold" />
                    <span className="absolute bottom-2 right-2 rounded bg-black/50 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-white/80">
                      Watch on YouTube
                    </span>
                  </div>
                  <div className="p-5">
                    <span className="text-xs font-semibold uppercase tracking-wide text-gold">{v.tag}</span>
                    <h3 className="mt-1 font-display text-lg font-semibold text-white">{v.title}</h3>
                    <p className="mt-2 text-sm text-white/60">{v.body}</p>
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Updates */}
        <section className="mt-16">
          <Reveal>
            <h2 className="font-mega text-3xl text-white sm:text-4xl">Industry updates</h2>
            <p className="mt-3 text-white/55">News and regulatory updates affecting South Africa&apos;s mining sector.</p>
          </Reveal>
          <div className="mt-8 space-y-4">
            {UPDATES.map((u, i) => (
              <Reveal key={u.title} delay={(i % 4) * 0.05}>
                <article className="ore-glow rounded-2xl border border-white/10 bg-obsidian-2 p-5">
                  <div className="flex items-center gap-3 text-xs">
                    <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 font-medium text-white/80">{u.category}</span>
                    <span className="text-white/45">{u.date}</span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-semibold text-white">{u.title}</h3>
                  <p className="mt-1 text-sm text-white/60">{u.body}</p>
                  <a
                    href={`https://www.google.com/search?q=${encodeURIComponent(u.title)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-gold hover:underline"
                  >
                    Read More <ArrowRight className="size-4" />
                  </a>
                </article>
              </Reveal>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
