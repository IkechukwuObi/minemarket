import { FlaskConical } from "lucide-react"

import { MinesBrowser } from "@/components/mines/MinesBrowser"
import { getMines } from "@/lib/data"
import { isDemoMine } from "@/lib/utils"
import { HeroVideo } from "@/components/marketing/HeroVideo"

export const metadata = {
  title: "Browse Mines | OreDesk",
}

export default async function MinesPage({
  searchParams,
}: {
  searchParams: Promise<{ mineral?: string }>
}) {
  const { mineral } = await searchParams
  const mines = await getMines()
  const hasDemo = mines.some(isDemoMine)

  return (
    <main className="bg-obsidian text-white">
      <section className="relative isolate overflow-hidden obsidian-scene grain border-b border-white/10">
        <HeroVideo />
        <div className="mx-auto max-w-7xl px-4 py-16 animate-fadeInUp">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">The marketplace</p>
          <h1 className="font-mega mt-3 text-5xl text-white sm:text-6xl">Browse verified mines</h1>
          <p className="mt-3 max-w-2xl text-white/60">
            Search verified South African mine listings by mineral, province, production and
            international readiness.
          </p>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-4 py-10">
        {hasDemo && (
          <div className="mb-6 flex items-start gap-2 rounded-lg border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
            <FlaskConical className="mt-0.5 size-4 shrink-0" />
            <p>
              Listings marked <span className="font-semibold">Sample · Demo</span> are illustrative sample data while
              OreDesk onboards its founding mines. They do not represent real companies or live offers.
            </p>
          </div>
        )}

        <MinesBrowser mines={mines} initialMineral={mineral} />
      </div>
    </main>
  )
}
