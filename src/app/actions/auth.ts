"use server"

import { createAdminClient } from "@/lib/supabase/server"
import { isSupabaseConfigured } from "@/lib/data"

export type RegisterInput = {
  email: string
  password: string
  name?: string
  company?: string
  userType: "buyer" | "seller"
}

export type RegisterResult = { ok: boolean; error?: string }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Register a new account. Creates the auth user already email-confirmed (via the
 * service role) so there is no confirmation-email friction — Supabase's built-in
 * SMTP is heavily rate-limited and was blocking real sign-ups. The client then
 * signs in with the same credentials to establish the session.
 */
export async function registerAccount(input: RegisterInput): Promise<RegisterResult> {
  if (!isSupabaseConfigured()) return { ok: false, error: "Sign-up is not available right now." }
  const email = (input.email ?? "").trim().toLowerCase()
  if (!EMAIL_RE.test(email)) return { ok: false, error: "Please enter a valid email address." }
  if ((input.password ?? "").length < 8) return { ok: false, error: "Password must be at least 8 characters." }
  if (input.userType !== "buyer" && input.userType !== "seller") {
    return { ok: false, error: "Please choose whether you are a buyer or a mine operator." }
  }

  try {
    const admin = await createAdminClient()
    const { error } = await admin.auth.admin.createUser({
      email,
      password: input.password,
      email_confirm: true,
      user_metadata: {
        name: (input.name ?? "").trim(),
        company_name: (input.company ?? "").trim(),
        user_type: input.userType,
      },
    })
    if (error) {
      if (/already|registered|exists|duplicate/i.test(error.message)) {
        return { ok: false, error: "An account with this email already exists. Try logging in." }
      }
      return { ok: false, error: error.message }
    }
    return { ok: true }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Unexpected error" }
  }
}
