import { Inbox, Mail } from "lucide-react"

import { getActivityStats } from "@/lib/data"
import { AnimatedCounter } from "@/components/ui/animated-counter"

/** REAL vs DEMO pill — meaning carried by colour AND label (a11y: not colour alone). */
function Pill({ kind }: { kind: "real" | "demo" }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
        kind === "real" ? "badge-real" : "badge-demo"
      }`}
    >
      {kind === "real" ? "Real" : "Demo"}
    </span>
  )
}

function StatTile({
  value,
  label,
  kind,
}: {
  value: number
  label: string
  kind: "real" | "demo"
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-clay-2 p-4">
      <div className="flex items-center justify-between">
        <AnimatedCounter value={value} className="font-mega text-3xl text-surface" />
        <Pill kind={kind} />
      </div>
      <p className="mt-1 text-sm text-surface/60">{label}</p>
    </div>
  )
}

function Group({
  title,
  icon: Icon,
  real,
  realLabel,
  demo,
  demoLabel,
}: {
  title: string
  icon: typeof Inbox
  real: number
  realLabel: string
  demo: number
  demoLabel: string
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-clay p-5">
      <div className="flex items-center gap-2">
        <span className="flex size-8 items-center justify-center rounded-lg bg-ironstone/15 text-ironstone-light">
          <Icon className="size-4" />
        </span>
        <h3 className="font-display font-semibold text-surface">{title}</h3>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <StatTile value={real} label={realLabel} kind="real" />
        <StatTile value={demo} label={demoLabel} kind="demo" />
      </div>
    </div>
  )
}

/** Admin overview that separates genuine activity from pre-launch sample data. */
export async function ActivityOverview() {
  const s = await getActivityStats()

  if (!s.configured) {
    return (
      <section className="rounded-2xl border border-white/10 bg-clay p-6 text-surface/70">
        Live activity is unavailable (database not configured).
      </section>
    )
  }

  return (
    <section>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-lg font-semibold text-surface">Activity — real vs sample</h2>
        <span className="text-xs text-surface/50">Pre-launch: most data is clearly-labelled sample data</span>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Group
          title="Buyer enquiries"
          icon={Inbox}
          real={s.enquiriesReal}
          realLabel="From verified buyers"
          demo={s.enquiriesDemo}
          demoLabel="Sample / seed enquiries"
        />
        <Group
          title="Outreach emails"
          icon={Mail}
          real={s.emailsSent}
          realLabel="Emails actually sent"
          demo={s.prospectsTotal}
          demoLabel="Imported prospects"
        />
      </div>
      <p className="mt-3 text-xs text-surface/45">
        Real = genuine activity ({s.prospectsContacted} prospect{s.prospectsContacted === 1 ? "" : "s"} contacted so far).
        Demo = pre-launch sample data shown while we onboard the founding cohort.
      </p>
    </section>
  )
}
