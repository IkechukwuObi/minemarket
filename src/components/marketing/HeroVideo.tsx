import { cn } from "@/lib/utils"

/** Cinematic mining-footage backdrop for dark hero sections.
 *  Parent must be `relative isolate overflow-hidden`. */
export function HeroVideo({
  src = "/hero-mine.mp4",
  className,
  overlay = "from-obsidian via-obsidian/55 to-obsidian/15",
  opacity = "opacity-55",
}: {
  src?: string
  className?: string
  overlay?: string
  opacity?: string
}) {
  return (
    <div className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)} aria-hidden>
      <video
        className={cn("size-full object-cover slow-zoom", opacity)}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
      >
        <source src={src} type="video/mp4" />
      </video>
      <div className={cn("absolute inset-0 bg-gradient-to-t", overlay)} />
    </div>
  )
}

export default HeroVideo
