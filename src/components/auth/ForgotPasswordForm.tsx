"use client"

import { useState } from "react"
import Link from "next/link"
import { toast } from "sonner"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function ForgotPasswordForm() {
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const email = String(fd.get("email"))
    setLoading(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/login`,
      })
      if (error) {
        toast.error("Couldn't send reset link", { description: error.message })
        return
      }
      setSent(true)
      toast.success("Reset link sent", { description: "Check your inbox for a password reset link." })
    } catch (err) {
      toast.error("Couldn't send reset link", { description: err instanceof Error ? err.message : "Unexpected error" })
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <div className="rounded-lg border border-gold/30 bg-gold/10 p-4 text-sm text-white/80">
        If an account exists for that email, a password reset link is on its way. Check your inbox.
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="email" className="text-white/70">Email</Label>
        <Input id="email" name="email" type="email" required placeholder="you@company.com" className="bg-white/5 border-white/15 text-white placeholder:text-white/40" />
      </div>
      <Button type="submit" disabled={loading} className="w-full bg-gold text-navy hover:bg-gold-light">
        {loading ? "Sending…" : "Send Reset Link"}
      </Button>
      <p className="text-center text-sm text-white/60">
        Remembered it?{" "}
        <Link href="/auth/login" className="font-medium text-gold hover:underline">
          Back to login
        </Link>
      </p>
    </form>
  )
}

export default ForgotPasswordForm
