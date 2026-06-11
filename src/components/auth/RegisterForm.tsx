"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase/client"
import { registerAccount } from "@/app/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function RegisterForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [userType, setUserType] = useState<"buyer" | "seller">("buyer")

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    setLoading(true)
    const email = String(fd.get("email")).trim().toLowerCase()
    const password = String(fd.get("password"))
    try {
      // Create the account already confirmed (server-side, service role) so there
      // is no rate-limited confirmation email blocking sign-up.
      const res = await registerAccount({
        email,
        password,
        name: String(fd.get("name")),
        company: String(fd.get("company_name")),
        userType,
      })
      if (!res.ok) {
        toast.error("Registration failed", { description: res.error })
        return
      }
      // Establish the session by signing in with the same credentials.
      const supabase = createClient()
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
      if (signInError) {
        toast.success("Account created", { description: "Please log in to continue." })
        router.push("/auth/login")
        return
      }
      toast.success("Welcome to OreDesk")
      router.push("/dashboard")
      router.refresh()
    } catch (err) {
      toast.error("Registration failed", { description: err instanceof Error ? err.message : "Unexpected error" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {/* Account type */}
      <div className="space-y-1.5">
        <Label className="text-white/70">I am a…</Label>
        <div className="grid grid-cols-2 gap-2">
          {([
            { v: "buyer", label: "Mineral Buyer" },
            { v: "seller", label: "Mine Operator" },
          ] as const).map((o) => (
            <button
              key={o.v}
              type="button"
              onClick={() => setUserType(o.v)}
              aria-pressed={userType === o.v}
              className={cn(
                "rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                userType === o.v
                  ? "border-gold bg-gold text-navy"
                  : "border-white/15 bg-white/5 text-white/70 hover:border-gold"
              )}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="name" className="text-white/70">Full Name</Label>
        <Input id="name" name="name" required placeholder="Jane Doe" className="bg-white/5 border-white/15 text-white placeholder:text-white/40" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="company_name" className="text-white/70">Company Name</Label>
        <Input id="company_name" name="company_name" placeholder="Acme Commodities Ltd" className="bg-white/5 border-white/15 text-white placeholder:text-white/40" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="email" className="text-white/70">Email</Label>
        <Input id="email" name="email" type="email" required placeholder="you@company.com" className="bg-white/5 border-white/15 text-white placeholder:text-white/40" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="password" className="text-white/70">Password</Label>
        <Input id="password" name="password" type="password" required minLength={8} placeholder="At least 8 characters" className="bg-white/5 border-white/15 text-white placeholder:text-white/40" />
      </div>

      <Button type="submit" disabled={loading} className="w-full bg-gold text-navy hover:bg-gold-light">
        {loading ? "Creating account…" : "Create Account"}
      </Button>
      <p className="text-center text-sm text-white/60">
        Already have an account?{" "}
        <Link href="/auth/login" className="font-medium text-gold hover:underline">
          Log in
        </Link>
      </p>
    </form>
  )
}

export default RegisterForm
