"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { toast } from "sonner"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function LoginForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    setLoading(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithPassword({
        email: String(fd.get("email")),
        password: String(fd.get("password")),
      })
      if (error) {
        toast.error("Sign in failed", { description: error.message })
        return
      }
      const next = new URLSearchParams(window.location.search).get("next") || "/dashboard"
      toast.success("Signed in")
      router.push(next)
      router.refresh()
    } catch (err) {
      toast.error("Sign in failed", { description: err instanceof Error ? err.message : "Unexpected error" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="email" className="text-white/70">Email</Label>
        <Input id="email" name="email" type="email" required placeholder="you@company.com" className="bg-white/5 border-white/15 text-white placeholder:text-white/40" />
      </div>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="password" className="text-white/70">Password</Label>
          <Link href="/auth/forgot-password" className="text-xs text-gold hover:underline">
            Forgot password?
          </Link>
        </div>
        <Input id="password" name="password" type="password" required placeholder="••••••••" className="bg-white/5 border-white/15 text-white placeholder:text-white/40" />
      </div>
      <Button type="submit" disabled={loading} className="w-full bg-gold text-navy hover:bg-gold-light">
        {loading ? "Signing in…" : "Sign In"}
      </Button>
      <p className="text-center text-sm text-white/60">
        Need an account?{" "}
        <Link href="/auth/register" className="font-medium text-gold hover:underline">
          Register
        </Link>
      </p>
    </form>
  )
}

export default LoginForm
