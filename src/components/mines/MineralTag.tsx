import { mineralConfig } from "@/lib/minerals"
import { cn } from "@/lib/utils"

/** A colour-keyed commodity pill: swatch + label (replaces emoji chips). */
export function MineralTag({
  mineral,
  className,
}: {
  mineral: string | null | undefined
  className?: string
}) {
  const c = mineralConfig(mineral)
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium",
        c.chip,
        className
      )}
    >
      <span className={cn("size-2 rounded-[2px]", c.dot)} aria-hidden />
      {c.label}
    </span>
  )
}

/** A bare colour swatch, optionally followed by the mineral's name. */
export function MineralDot({
  mineral,
  withLabel = false,
  label,
}: {
  mineral: string | null | undefined
  withLabel?: boolean
  label?: string
}) {
  const c = mineralConfig(mineral)
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn("size-2 shrink-0 rounded-[2px]", c.dot)} aria-hidden />
      {withLabel && (label ?? c.label)}
    </span>
  )
}

export default MineralTag
