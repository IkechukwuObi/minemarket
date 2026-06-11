"use server"

import { Resend } from "resend"
import nodemailer from "nodemailer"

import { createAdminClient } from "@/lib/supabase/server"
import { isSupabaseConfigured } from "@/lib/data"
import { isGmailConfigured, isSendConfigured } from "@/lib/outreach/data"
import { OPERATOR_SEQUENCE, BUYER_SEQUENCE, INVESTOR_SEQUENCE, type OutreachSequence } from "@/lib/outreach/templates"
import { renderEmail, renderShortMessage } from "@/lib/outreach/render"

const SEQ_BY_SEGMENT: Record<string, OutreachSequence> = {
  operator: OPERATOR_SEQUENCE,
  buyer: BUYER_SEQUENCE,
  investor: INVESTOR_SEQUENCE,
}

const SENDER_NAME = process.env.OUTREACH_SENDER_NAME || ""
const SENDER_TITLE = "Partnerships, OreDesk"

export type SendResult = {
  ok: boolean
  error?: string
  manual?: boolean // step was a non-email (phone/whatsapp) task, logged for you to do
  done?: boolean // sequence already complete
  channel?: string
  step?: number
}

const SENDER_PHONE = process.env.OUTREACH_SENDER_PHONE || ""

function tokensFor(p: {
  contact_name: string | null
  company_name: string
  commodities: string[]
}): Record<string, string> {
  return {
    contact_name: p.contact_name || "there",
    company_name: p.company_name,
    commodity: p.commodities?.[0] || "your commodity",
    sender_name: SENDER_NAME,
    sender_title: SENDER_TITLE,
    sender_phone: SENDER_PHONE,
    sender_email: process.env.GMAIL_USER || process.env.RESEND_FROM_EMAIL || "",
  }
}

/** Send one email via Gmail SMTP (preferred when configured) or Resend. */
async function sendEmail(args: {
  to: string
  subject: string
  text: string
}): Promise<{ id?: string; error?: string }> {
  // Reply/mailto-based unsubscribe (no web link, since we are not hosting publicly yet).
  const fromAddr = isGmailConfigured()
    ? (process.env.GMAIL_USER as string)
    : (process.env.RESEND_FROM_EMAIL as string)
  const headers = { "List-Unsubscribe": `<mailto:${fromAddr}?subject=unsubscribe>` }
  if (isGmailConfigured()) {
    try {
      const transport = nodemailer.createTransport({
        service: "gmail",
        auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
      })
      const info = await transport.sendMail({
        from: `${SENDER_NAME} <${process.env.GMAIL_USER}>`,
        to: args.to,
        subject: args.subject,
        text: args.text,
        headers,
      })
      return { id: info.messageId }
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Gmail send failed" }
    }
  }
  const resend = new Resend(process.env.RESEND_API_KEY)
  const fromName = process.env.RESEND_FROM_NAME || "OreDesk"
  const fromEmail = process.env.RESEND_FROM_EMAIL as string
  const { data, error } = await resend.emails.send({
    from: `${fromName} <${fromEmail}>`,
    to: args.to,
    subject: args.subject,
    text: args.text,
    headers,
  })
  return { id: data?.id, error: error?.message }
}

/** Send (or log) the next step in this prospect's sequence. */
export async function sendNextStep(prospectId: string): Promise<SendResult> {
  if (!isSupabaseConfigured()) return { ok: false, error: "Supabase not configured." }
  if (!isSendConfigured())
    return { ok: false, error: "No email provider configured — set GMAIL_USER + GMAIL_APP_PASSWORD (or Resend keys) in .env.local." }

  try {
    const supabase = await createAdminClient()
    const { data: p } = await supabase.from("outreach_prospects").select("*").eq("id", prospectId).single()
    if (!p) return { ok: false, error: "Prospect not found." }
    if (!p.email) return { ok: false, error: "Prospect has no email address." }
    if (p.status === "suppressed") return { ok: false, error: "Prospect is suppressed." }

    // Hard suppression check before every send
    const { data: supp } = await supabase.from("outreach_suppression").select("id").eq("email", p.email).limit(1)
    if (supp && supp.length > 0) return { ok: false, error: "Email is on the suppression list." }

    const seq = SEQ_BY_SEGMENT[p.segment] ?? OPERATOR_SEQUENCE

    // step index = how many messages already logged for this prospect
    const { count } = await supabase
      .from("outreach_messages")
      .select("*", { head: true, count: "exact" })
      .eq("prospect_id", prospectId)
    const stepIndex = count ?? 0
    if (stepIndex >= seq.steps.length) return { ok: true, done: true }

    const step = seq.steps[stepIndex]
    const tokens = tokensFor({
      contact_name: p.contact_name,
      company_name: p.company_name,
      commodities: p.commodities,
    })

    if (step.channel !== "email") {
      // Non-email step (phone/WhatsApp): log it as a manual task and advance.
      const body = renderShortMessage(step, tokens)
      await supabase.from("outreach_messages").insert({
        prospect_id: prospectId,
        step_order: step.order,
        channel: step.channel,
        body,
        status: "queued",
      })
      await supabase.from("outreach_prospects").update({ status: "in_sequence" }).eq("id", prospectId)
      return { ok: true, manual: true, channel: step.channel, step: step.order }
    }

    const { subject, body } = renderEmail(step, tokens)
    const result = await sendEmail({
      to: p.email,
      subject,
      text: body,
    })

    await supabase.from("outreach_messages").insert({
      prospect_id: prospectId,
      step_order: step.order,
      channel: "email",
      subject,
      body,
      status: result.error ? "failed" : "sent",
      provider_id: result.id ?? null,
      error: result.error ?? null,
      sent_at: new Date().toISOString(),
    })

    if (result.error) return { ok: false, error: result.error }

    await supabase.from("outreach_prospects").update({ status: "in_sequence" }).eq("id", prospectId)
    return { ok: true, channel: "email", step: step.order }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Unexpected error" }
  }
}

/** Send step 1 to up to `limit` brand-new prospects (gentle throttle). */
export async function sendToNewProspects(limit = 15): Promise<{ ok: boolean; sent: number; failed: number; error?: string }> {
  if (!isSupabaseConfigured()) return { ok: false, sent: 0, failed: 0, error: "Supabase not configured." }
  if (!isSendConfigured()) return { ok: false, sent: 0, failed: 0, error: "No email provider configured." }
  try {
    const supabase = await createAdminClient()
    const { data: prospects } = await supabase
      .from("outreach_prospects")
      .select("id")
      .eq("status", "new")
      .not("email", "is", null)
      .limit(Math.min(limit, 50))
    let sent = 0
    let failed = 0
    for (const pr of prospects ?? []) {
      const r = await sendNextStep(pr.id)
      if (r.ok) sent++
      else failed++
      await new Promise((res) => setTimeout(res, 350)) // be gentle on the send API
    }
    return { ok: true, sent, failed }
  } catch (e) {
    return { ok: false, sent: 0, failed: 0, error: e instanceof Error ? e.message : "Unexpected error" }
  }
}
