"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import { AlertTriangle, CheckCircle2, CalendarClock, Send, Trash2, RefreshCw, Loader2 } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  listQueue,
  approvePost,
  schedulePost,
  publishNow,
  deletePost,
} from "@/app/actions/publish"
import type { ContentPost, PostStatus } from "@/lib/publish/types"

const STATUS_STYLE: Record<PostStatus, string> = {
  draft: "bg-white/10 text-white/70",
  approved: "bg-blue-500/15 text-blue-300",
  scheduled: "bg-amber-500/15 text-amber-300",
  posted: "bg-emerald-500/15 text-emerald-300",
  failed: "bg-red-500/15 text-red-300",
}

function fmt(dt: string | null): string {
  if (!dt) return "—"
  const d = new Date(dt)
  if (Number.isNaN(d.getTime())) return "—"
  return d.toLocaleString("en-ZA", { dateStyle: "medium", timeStyle: "short" })
}

export function ContentQueue() {
  const [posts, setPosts] = useState<ContentPost[]>([])
  const [loading, setLoading] = useState(true)
  const [warning, setWarning] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    const r = await listQueue()
    setLoading(false)
    if (!r.ok) {
      setWarning(r.error ?? "Could not load the queue.")
      setPosts(r.data ?? [])
      return
    }
    setWarning(null)
    setPosts(r.data ?? [])
  }

  useEffect(() => {
    load()
  }, [])

  async function withBusy(id: string, fn: () => Promise<{ ok: boolean; error?: string }>, okMsg: string) {
    setBusyId(id)
    const r = await fn()
    setBusyId(null)
    if (!r.ok) {
      toast.error("Action failed", { description: r.error })
      return
    }
    toast.success(okMsg)
    load()
  }

  return (
    <div>
      {warning && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-200">
          <AlertTriangle className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-semibold">Queue unavailable.</p>
            <p className="mt-0.5">{warning}</p>
          </div>
        </div>
      )}

      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-white/55">
          {posts.length} post{posts.length === 1 ? "" : "s"} in the queue. Scheduled posts publish automatically via the daily cron.
        </p>
        <Button onClick={load} disabled={loading} size="sm" variant="outline" className="gap-1 border-white/15 bg-transparent text-white/80 hover:bg-white/5 hover:text-white">
          <RefreshCw className={cn("size-4", loading && "animate-spin")} /> Refresh
        </Button>
      </div>

      {loading && posts.length === 0 ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 p-12 text-white/50">
          <Loader2 className="size-4 animate-spin" /> Loading queue…
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/15 p-12 text-center text-white/50">
          No posts yet. Generate posts in the Content Studio and save them to the queue.
        </div>
      ) : (
        <ul className="space-y-4">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              busy={busyId === post.id}
              onApprove={() => withBusy(post.id, () => approvePost(post.id), "Approved")}
              onSchedule={(iso) => withBusy(post.id, () => schedulePost(post.id, iso), "Scheduled")}
              onPublish={() =>
                withBusy(post.id, async () => {
                  const r = await publishNow(post.id)
                  return { ok: r.ok, error: r.error }
                }, "Published")
              }
              onDelete={() => withBusy(post.id, () => deletePost(post.id), "Deleted")}
            />
          ))}
        </ul>
      )}
    </div>
  )
}

function PostCard({
  post,
  busy,
  onApprove,
  onSchedule,
  onPublish,
  onDelete,
}: {
  post: ContentPost
  busy: boolean
  onApprove: () => void
  onSchedule: (iso: string) => void
  onPublish: () => void
  onDelete: () => void
}) {
  const [scheduleAt, setScheduleAt] = useState("")

  function doSchedule() {
    if (!scheduleAt) {
      toast.error("Pick a date and time first.")
      return
    }
    // datetime-local has no timezone — interpret in local time, convert to ISO.
    const iso = new Date(scheduleAt).toISOString()
    onSchedule(iso)
  }

  return (
    <li className="rounded-xl border border-white/10 bg-obsidian-2 p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium capitalize", STATUS_STYLE[post.status])}>
          {post.status}
        </span>
        {(post.platforms ?? []).map((pl) => (
          <span key={pl} className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-xs font-medium capitalize text-white/80">
            {pl}
          </span>
        ))}
        {post.angle && <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-xs text-white/55">{post.angle}</span>}
        {post.commodity && <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-xs text-white/55">{post.commodity}</span>}
      </div>

      <p className="mt-3 whitespace-pre-wrap text-sm text-white/85">{post.body}</p>

      {post.hashtags?.length > 0 && (
        <p className="mt-2 text-xs font-medium text-gold">
          {post.hashtags.map((t) => (t.startsWith("#") ? t : `#${t}`)).join(" ")}
        </p>
      )}

      <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-white/50">
        <div className="flex gap-1"><dt>Created:</dt><dd>{fmt(post.created_at)}</dd></div>
        <div className="flex gap-1"><dt>Scheduled:</dt><dd>{fmt(post.scheduled_at)}</dd></div>
        {post.posted_at && <div className="flex gap-1"><dt>Posted:</dt><dd>{fmt(post.posted_at)}</dd></div>}
      </dl>

      {post.platform_results && post.platform_results.length > 0 && (
        <ul className="mt-2 space-y-0.5 text-xs">
          {post.platform_results.map((r, i) => (
            <li key={i} className={cn(r.ok ? "text-emerald-300" : r.skipped ? "text-white/50" : "text-red-400")}>
              <span className="capitalize">{r.platform}</span>: {r.ok ? `posted${r.id ? ` (${r.id})` : ""}` : r.error ?? (r.skipped ? "skipped" : "failed")}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex flex-wrap items-end gap-2">
        <Button
          size="sm"
          variant="outline"
          className="gap-1 border-white/15 bg-transparent text-white/80 hover:bg-white/5 hover:text-white"
          disabled={busy || post.status !== "draft"}
          onClick={onApprove}
        >
          <CheckCircle2 className="size-4" /> Approve
        </Button>

        <div className="flex items-end gap-1.5">
          <div>
            <Label className="text-xs text-white/50">Schedule</Label>
            <Input
              type="datetime-local"
              value={scheduleAt}
              onChange={(e) => setScheduleAt(e.target.value)}
              className="mt-1 h-9 w-56 border-white/15 bg-obsidian text-xs text-white"
              disabled={busy}
            />
          </div>
          <Button size="sm" variant="outline" className="gap-1 border-white/15 bg-transparent text-white/80 hover:bg-white/5 hover:text-white" disabled={busy} onClick={doSchedule}>
            <CalendarClock className="size-4" /> Set
          </Button>
        </div>

        <Button
          size="sm"
          className="gap-1 bg-gold text-obsidian hover:bg-gold-light"
          disabled={busy || post.status === "posted"}
          onClick={onPublish}
        >
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} Publish now
        </Button>

        <Button
          size="sm"
          variant="outline"
          className="ml-auto gap-1 border-red-400/30 bg-transparent text-red-300 hover:bg-red-500/10 hover:text-red-200"
          disabled={busy}
          onClick={onDelete}
        >
          <Trash2 className="size-4" /> Delete
        </Button>
      </div>
    </li>
  )
}

export default ContentQueue
