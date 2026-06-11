"use server"

// ============================================================
// Content Studio — server action (multi-provider, plain fetch, no SDK).
//
// Generates founder-voiced LinkedIn posts. Picks the LLM provider from whichever
// API key is configured, preferring the FREE options first:
//   GEMINI_API_KEY  -> Google Gemini (free tier, no card)
//   GROQ_API_KEY    -> Groq (free tier, very fast)
//   ANTHROPIC_API_KEY -> Anthropic Claude (paid)
// Server-only: the key never reaches the client.
// ============================================================

import { buildPrompt, type AnglePromptInput } from "@/lib/content/prompts"
import { COMMODITIES } from "@/lib/seo/landing"

export type GeneratedPost = { text: string; hashtags: string[] }
export type GenerateInput = { angle: string; commodity?: string; count?: number }
export type GenerateResult = { ok: boolean; posts?: GeneratedPost[]; error?: string; provider?: string }

/** Call whichever LLM provider is configured. Returns raw text. */
async function callLLM(system: string, user: string): Promise<{ ok: boolean; text?: string; error?: string; provider?: string }> {
  const gemini = process.env.GEMINI_API_KEY
  const groq = process.env.GROQ_API_KEY
  const anthropic = process.env.ANTHROPIC_API_KEY

  // ---- Google Gemini (free) ----
  if (gemini) {
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash"
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${gemini}`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: system }] },
            contents: [{ role: "user", parts: [{ text: user }] }],
            generationConfig: { maxOutputTokens: 4096, temperature: 0.9, responseMimeType: "application/json" },
          }),
        }
      )
      if (!res.ok) {
        if (res.status === 429) return { ok: false, provider: "gemini", error: "Free Gemini limit reached for now. Wait a minute (or until tomorrow on the daily cap) and try again, or generate fewer posts at a time." }
        return { ok: false, provider: "gemini", error: `Gemini API error (${res.status}). ${(await res.text().catch(() => "")).slice(0, 300)}` }
      }
      const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] }
      const text = (data.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("").trim()
      return text ? { ok: true, text, provider: "gemini" } : { ok: false, provider: "gemini", error: "Empty Gemini response." }
    } catch (e) {
      return { ok: false, provider: "gemini", error: e instanceof Error ? e.message : "Gemini call failed" }
    }
  }

  // ---- Groq (free, OpenAI-compatible) ----
  if (groq) {
    const model = process.env.GROQ_MODEL || "llama-3.3-70b-versatile"
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { authorization: `Bearer ${groq}`, "content-type": "application/json" },
        body: JSON.stringify({
          model,
          temperature: 0.9,
          max_tokens: 1800,
          messages: [{ role: "system", content: system }, { role: "user", content: user }],
        }),
      })
      if (!res.ok) return { ok: false, provider: "groq", error: `Groq API error (${res.status}). ${(await res.text().catch(() => "")).slice(0, 300)}` }
      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] }
      const text = (data.choices?.[0]?.message?.content ?? "").trim()
      return text ? { ok: true, text, provider: "groq" } : { ok: false, provider: "groq", error: "Empty Groq response." }
    } catch (e) {
      return { ok: false, provider: "groq", error: e instanceof Error ? e.message : "Groq call failed" }
    }
  }

  // ---- Anthropic Claude (paid) ----
  if (anthropic) {
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "x-api-key": anthropic, "anthropic-version": "2023-06-01", "content-type": "application/json" },
        body: JSON.stringify({
          model: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6",
          max_tokens: 1800,
          system,
          messages: [{ role: "user", content: user }],
        }),
      })
      if (!res.ok) return { ok: false, provider: "anthropic", error: `Anthropic API error (${res.status}). ${(await res.text().catch(() => "")).slice(0, 300)}` }
      const data = (await res.json()) as { content?: { type: string; text?: string }[] }
      const text = (data.content ?? []).filter((b) => b.type === "text").map((b) => b.text ?? "").join("\n").trim()
      return text ? { ok: true, text, provider: "anthropic" } : { ok: false, provider: "anthropic", error: "Empty Anthropic response." }
    } catch (e) {
      return { ok: false, provider: "anthropic", error: e instanceof Error ? e.message : "Anthropic call failed" }
    }
  }

  return {
    ok: false,
    error: "No AI provider configured. Add a free GEMINI_API_KEY (aistudio.google.com) or GROQ_API_KEY (console.groq.com), or a paid ANTHROPIC_API_KEY.",
  }
}

/** Strip code fences / stray prose and pull out the first JSON array. */
function parsePosts(raw: string): GeneratedPost[] | null {
  let text = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim()
  if (!text.startsWith("[")) {
    const start = text.indexOf("[")
    const end = text.lastIndexOf("]")
    if (start === -1 || end === -1 || end <= start) return null
    text = text.slice(start, end + 1)
  }
  let parsed: unknown
  try { parsed = JSON.parse(text) } catch { return null }
  if (!Array.isArray(parsed)) return null
  const posts: GeneratedPost[] = []
  for (const item of parsed) {
    if (!item || typeof item !== "object") continue
    const obj = item as Record<string, unknown>
    const postText = typeof obj.text === "string" ? obj.text.trim() : ""
    if (!postText) continue
    const tagsRaw = Array.isArray(obj.hashtags) ? obj.hashtags : []
    const hashtags = tagsRaw.filter((t): t is string => typeof t === "string").map((t) => t.replace(/^#/, "").trim()).filter(Boolean)
    posts.push({ text: postText, hashtags })
  }
  return posts.length > 0 ? posts : null
}

function resolveCommodityLabel(commodity?: string): string | undefined {
  if (!commodity) return undefined
  const match = COMMODITIES.find((c) => c.slug === commodity || c.label === commodity)
  return match?.label ?? commodity
}

export async function generateLinkedInPosts(input: GenerateInput): Promise<GenerateResult> {
  const count = Math.min(Math.max(Math.trunc(input.count ?? 1), 1), 5)
  const commodityLabel = resolveCommodityLabel(input.commodity)
  const promptInput: AnglePromptInput = { commodity: commodityLabel }
  const built = buildPrompt(input.angle, promptInput)
  if (!built) return { ok: false, error: `Unknown angle: ${input.angle}` }

  const userMessage =
    count > 1
      ? `${built.user}\n\nProduce ${count} distinct variations as separate elements in a JSON array. Each must be a complete, standalone post with its own hashtags. Return ONLY the JSON array, no other text.`
      : `${built.user}\n\nReturn ONLY a JSON array with exactly 1 element, no other text.`

  const llm = await callLLM(built.system, userMessage)
  if (!llm.ok || !llm.text) return { ok: false, error: llm.error ?? "Generation failed.", provider: llm.provider }

  const posts = parsePosts(llm.text)
  if (!posts) return { ok: false, error: "Could not parse posts from the model response.", provider: llm.provider }
  return { ok: true, posts: posts.slice(0, count), provider: llm.provider }
}
