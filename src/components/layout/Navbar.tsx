"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { Logo } from "@/components/layout/Logo"

const NAV_LINKS = [
  { href: "/mines", label: "Browse Mines" },
  { href: "/tenders", label: "Tender Board" },
  { href: "/market-pulse", label: "Market Pulse" },
  { href: "/insights", label: "Insights" },
  { href: "/about", label: "About" },
]

export function Navbar({
  initialEmail = null,
  initialUserType = null,
}: {
  initialEmail?: string | null
  initialUserType?: string | null
}) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState<string | null>(initialEmail)
  const [userType, setUserType] = useState<string | null>(initialUserType)

  useEffect(() => {
    const supabase = createClient()
    // Initial state comes from the server (layout). Here we only react to live
    // client-side auth changes so the navbar updates on login/logout without a reload.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_OUT") {
        setEmail(null)
        setUserType(null)
        return
      }
      const user = session?.user
      if (!user) return // ignore null INITIAL_SESSION — keep server-provided state
      setEmail(user.email ?? null)
      const { data: profile } = await supabase
        .from("users_profile")
        .select("user_type")
        .eq("id", user.id)
        .single()
      setUserType(profile?.user_type ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`)

  const linkClass = (href: string) =>
    cn(
      "py-1 text-sm transition-colors hover:text-gold",
      isActive(href)
        ? "text-gold font-semibold border-b-2 border-gold"
        : "text-white/80"
    )

  const isLoggedIn = !!email

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-obsidian/80 text-white shadow-[0_1px_0_0_rgba(196,154,26,0.15)] backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <Logo />
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass(l.href)}>
              {l.label}
            </Link>
          ))}
          {isLoggedIn && (
            <Link href="/dashboard" className={linkClass("/dashboard")}>
              Dashboard
            </Link>
          )}
          {userType === "admin" && (
            <>
              <Link href="/admin" className={linkClass("/admin")}>
                Admin
              </Link>
              <Link href="/analytics" className={linkClass("/analytics")}>
                Analytics
              </Link>
            </>
          )}
        </div>

        {/* Desktop right side */}
        <div className="hidden items-center gap-3 lg:flex">
          <Button asChild className="bg-gold text-navy hover:bg-gold-light">
            <Link href="/submit-mine">List Your Mine</Link>
          </Button>
          {isLoggedIn ? (
            <span className="max-w-[12rem] truncate text-sm text-white/70">
              {email}
            </span>
          ) : (
            <>
              <Link href="/auth/login" className={linkClass("/auth/login")}>
                Login
              </Link>
              <Button
                asChild
                variant="outline"
                className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"
              >
                <Link href="/auth/register">Register</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="lg:hidden"
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </nav>

      {/* Mobile slide-down menu */}
      {open && (
        <div className="border-t border-white/10 bg-obsidian lg:hidden animate-fadeInUp">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={linkClass(l.href)}
              >
                {l.label}
              </Link>
            ))}
            {isLoggedIn && (
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className={linkClass("/dashboard")}
              >
                Dashboard
              </Link>
            )}
            {userType === "admin" && (
              <>
                <Link href="/admin" onClick={() => setOpen(false)} className={linkClass("/admin")}>
                  Admin
                </Link>
                <Link href="/analytics" onClick={() => setOpen(false)} className={linkClass("/analytics")}>
                  Analytics
                </Link>
              </>
            )}

            <div className="mt-3 flex flex-col gap-2 border-t border-white/10 pt-3">
              <Button
                asChild
                className="bg-gold text-navy hover:bg-gold-light"
              >
                <Link href="/submit-mine" onClick={() => setOpen(false)}>
                  List Your Mine
                </Link>
              </Button>
              {isLoggedIn ? (
                <span className="truncate text-sm text-white/70">{email}</span>
              ) : (
                <>
                  <Link
                    href="/auth/login"
                    onClick={() => setOpen(false)}
                    className={linkClass("/auth/login")}
                  >
                    Login
                  </Link>
                  <Button
                    asChild
                    variant="outline"
                    className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"
                  >
                    <Link href="/auth/register" onClick={() => setOpen(false)}>
                      Register
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
