import Link from "next/link"
import { Logo } from "@/components/layout/Logo"

const FOOTER_LINKS = [
  { href: "/mines", label: "Browse Mines" },
  { href: "/suppliers", label: "Find Suppliers" },
  { href: "/founding-mines", label: "Founding Mines" },
  { href: "/tenders", label: "Tender Board" },
  { href: "/market-pulse", label: "Market Pulse" },
  { href: "/insights", label: "Insights" },
  { href: "/about", label: "About" },
  { href: "/pricing", label: "Pricing" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
]

export function Footer() {
  return (
    <footer className="topo border-t border-white/10 bg-obsidian text-white">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="flex flex-col justify-between gap-8 md:flex-row">
          {/* Left: logo + tagline */}
          <div className="max-w-sm">
            <Logo />
            <p className="mt-3 text-sm text-white/70">
              South Africa&apos;s first verified B2B mining commodity
              marketplace. Connecting verified mine operators with serious
              buyers.
            </p>
          </div>

          {/* Right: links */}
          <nav className="grid grid-cols-2 gap-x-12 gap-y-2 sm:grid-cols-4 md:grid-cols-2">
            {FOOTER_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="text-sm text-white/80 transition-colors hover:text-gold"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-sm text-white/60">
          © 2026 OreDesk. South Africa&apos;s first verified B2B mining
          marketplace.
        </div>
      </div>
    </footer>
  )
}

export default Footer
