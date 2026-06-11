// ============================================================
// Outreach rendering: fills {{tokens}} and appends the OreDesk signature +
// a reply-based opt-out (no links, since the platform is hosted locally and we
// don't want to send URLs or over-promise). POPIA opt-out is satisfied by the
// "reply UNSUBSCRIBE" instruction + the mailto List-Unsubscribe header.
// Pure functions, safe server-side or client-side (preview).
// ============================================================

import type { SequenceStep } from "@/lib/outreach/templates"

export type RenderTokens = Record<string, string | undefined>

// Signature doubles as the POPIA footer. No website link (not yet hosted).
const EMAIL_FOOTER = `Kind regards,
{{sender_name}}
{{sender_title}}
OreDesk | Johannesburg, South Africa
{{sender_phone}} | {{sender_email}}

If you would prefer not to receive these emails, reply with the word UNSUBSCRIBE and we will remove you right away.`

/** Replace {{token}} occurrences; unknown tokens render as an empty string. */
export function renderTemplate(text: string, tokens: RenderTokens): string {
  return text.replace(/\{\{(\w+)\}\}/g, (_, key: string) => tokens[key] ?? "")
}

/** Render a full email step (subject + body + signature/footer). */
export function renderEmail(
  step: SequenceStep,
  tokens: RenderTokens
): { subject: string; body: string } {
  const subject = renderTemplate(step.subject ?? "", tokens)
  const body = `${renderTemplate(step.body, tokens)}\n\n${renderTemplate(EMAIL_FOOTER, tokens)}`
  return { subject, body }
}

/** Render a short-form (phone/WhatsApp) step. No links; reply-based opt-out. */
export function renderShortMessage(step: SequenceStep, tokens: RenderTokens): string {
  return `${renderTemplate(step.body, tokens)}\n\n(Reply STOP to opt out.)`
}
