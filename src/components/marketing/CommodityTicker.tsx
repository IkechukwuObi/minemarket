"use client"

const PRICES = [
  { c: "Gold", p: "$2,350/oz", up: true, d: "+1.8%" },
  { c: "Platinum", p: "$1,010/oz", up: false, d: "-0.6%" },
  { c: "Chrome", p: "$305/t", up: true, d: "+4.1%" },
  { c: "Manganese", p: "$4.85/dmtu", up: true, d: "+2.2%" },
  { c: "Coal (API4)", p: "$118/t", up: false, d: "-1.3%" },
  { c: "Iron Ore", p: "$104/t", up: false, d: "-0.9%" },
  { c: "Copper", p: "$9,420/t", up: true, d: "+0.7%" },
]

/** Seamless looping commodity price strip. Indicative values (honest pre-launch). */
export function CommodityTicker() {
  const items = [...PRICES, ...PRICES]
  return (
    <div className="flex items-center gap-4 py-3">
      <span className="ml-4 shrink-0 rounded-full border border-white/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-gold">
        Indicative
      </span>
      <div className="relative flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
        <div className="flex w-max animate-marquee items-center gap-8 pr-8">
          {items.map((x, i) => (
            <span key={i} className="flex shrink-0 items-center gap-2 text-sm">
              <span className="font-medium text-white/80">{x.c}</span>
              <span className="font-mono text-white/60">{x.p}</span>
              <span className={x.up ? "text-emerald-400" : "text-rose-400"}>{x.d}</span>
              <span className="text-white/20">/</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

export default CommodityTicker
