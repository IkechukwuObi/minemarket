import { cn } from "@/lib/utils"

/** OreDesk wordmark + gold mountain mark. Designed for the navy nav/footer. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg width="26" height="22" viewBox="0 0 28 24" fill="none" aria-hidden>
        <path d="M2 22 L9 8 L13 15 L18 4 L26 22 Z" fill="#C49A1A" />
        <path d="M18 4 L26 22 H20 L16 11 Z" fill="#E5B420" />
      </svg>
      <span className="text-lg font-bold tracking-tight">
        <span className="text-white">Ore</span>
        <span className="text-gold">Desk</span>
      </span>
    </span>
  )
}

export default Logo
