"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Sparkles, Copy, RefreshCw, Loader2, Hash } from "lucide-react"

import { cn } from "@/lib/utils"
import { ANGLES } from "@/lib/content/prompts"
import { COMMODITIES } from "@/lib/seo/landing"
import { generateLinkedInPosts, type GeneratedPost } from "@/app/actions/content"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const LINKEDIN_LIMIT = 3000
const NONE = "__none__"

/** Full text as it would appear pasted into LinkedIn (post + hashtags). */
function composed(post: GeneratedPost): string {
  const tags = post.hashtags.map((h) => `#${h}`).join(" ")
  return tags ? `${post.text}\n\n${tags}` : post.text
}

export function ContentStudio() {
  const [angle, setAngle] = useState(ANGLES[0].key)
  const [commodity, setCommodity] = useState<string>(NONE)
  const [count, setCount] = useState(3)
  const [busy, setBusy] = useState(false)
  const [posts, setPosts] = useState<GeneratedPost[]>([])

  const activeAngle = ANGLES.find((a) => a.key === angle)

  async function run() {
    setBusy(true)
    const r = await generateLinkedInPosts({
      angle,
      commodity: commodity === NONE ? undefined : commodity,
      count,
    })
    setBusy(false)
    if (!r.ok || !r.posts) {
      toast.error("Generation failed", { description: r.error })
      return
    }
    setPosts(r.posts)
    toast.success(`Generated ${r.posts.length} post${r.posts.length === 1 ? "" : "s"}`)
  }

  return (
    <div>
      <div className="rounded-xl border border-white/10 bg-obsidian-2 p-5">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-1.5">
            <Label>Angle</Label>
            <Select value={angle} onValueChange={setAngle}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {ANGLES.map((a) => (
                  <SelectItem key={a.key} value={a.key}>{a.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Commodity (optional)</Label>
            <Select value={commodity} onValueChange={setCommodity}>
              <SelectTrigger><SelectValue placeholder="Any commodity" /></SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>Any commodity</SelectItem>
                {COMMODITIES.map((c) => (
                  <SelectItem key={c.slug} value={c.slug}>{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>How many</Label>
            <Select value={String(count)} onValueChange={(v) => setCount(Number(v))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {[1, 2, 3, 4, 5].map((n) => (
                  <SelectItem key={n} value={String(n)}>{n} post{n === 1 ? "" : "s"}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {activeAngle && (
          <p className="mt-3 text-xs text-white/55">{activeAngle.hint}</p>
        )}

        <Button
          onClick={run}
          disabled={busy}
          className="mt-4 gap-2 bg-gold text-obsidian hover:bg-gold-light"
        >
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
          {busy ? "Generating…" : "Generate posts"}
        </Button>
      </div>

      {/* Results */}
      <div className="mt-6 space-y-4">
        {posts.length === 0 && !busy && (
          <div className="rounded-xl border border-dashed border-white/15 p-12 text-center text-white/50">
            Pick an angle and generate founder-ready LinkedIn posts. Nothing is published automatically — copy and post yourself.
          </div>
        )}

        {posts.map((post, i) => (
          <PostCard key={i} post={post} index={i} onRegenerate={run} regenerating={busy} />
        ))}
      </div>
    </div>
  )
}

function PostCard({
  post,
  index,
  onRegenerate,
  regenerating,
}: {
  post: GeneratedPost
  index: number
  onRegenerate: () => void
  regenerating: boolean
}) {
  const full = composed(post)
  const charCount = full.length
  const over = charCount > LINKEDIN_LIMIT

  async function copy() {
    try {
      await navigator.clipboard.writeText(full)
      toast.success("Copied to clipboard", { description: "Paste straight into LinkedIn." })
    } catch {
      toast.error("Copy failed", { description: "Your browser blocked clipboard access." })
    }
  }

  return (
    <div className="rounded-xl border border-white/10 bg-obsidian-2 p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-xs font-medium text-gold">
          Variation {index + 1}
        </span>
        <span
          className={cn(
            "text-xs",
            over ? "font-semibold text-red-400" : "text-white/50"
          )}
        >
          {charCount.toLocaleString()} / {LINKEDIN_LIMIT.toLocaleString()} chars
          {over ? " · over LinkedIn limit" : ""}
        </span>
      </div>

      <p className="whitespace-pre-wrap text-sm leading-relaxed text-white/90">{post.text}</p>

      {post.hashtags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {post.hashtags.map((h) => (
            <span
              key={h}
              className="inline-flex items-center gap-0.5 rounded-full bg-gold/15 px-2 py-0.5 text-xs font-medium text-gold"
            >
              <Hash className="size-3" />{h}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <Button onClick={copy} size="sm" variant="outline" className="gap-1.5 border-white/15 bg-transparent text-white/80 hover:bg-white/5 hover:text-white">
          <Copy className="size-3.5" /> Copy
        </Button>
        <Button
          onClick={onRegenerate}
          size="sm"
          variant="ghost"
          disabled={regenerating}
          className="gap-1.5 text-white/70 hover:bg-white/5 hover:text-white"
        >
          <RefreshCw className={cn("size-3.5", regenerating && "animate-spin")} /> Regenerate
        </Button>
      </div>
    </div>
  )
}

export default ContentStudio
