"use client"

import { useRef, useState } from "react"
import { Move } from "lucide-react"

import { cn } from "@/lib/utils"

/** Oversized, draggable photo panel: the image renders wider than its frame so
 *  visitors can drag horizontally to explore more of the shot, instead of only
 *  ever seeing a static center-cropped frame. A real drag cancels the parent
 *  <Link> navigation; a plain click/tap still opens the mine. */
export function MineCardPanImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const layerRef = useRef<HTMLDivElement>(null)
  const [translateX, setTranslateX] = useState(0)
  const drag = useRef({ active: false, startX: 0, startTranslate: 0, moved: 0 })

  function clamp(x: number) {
    const container = containerRef.current
    const layer = layerRef.current
    if (!container || !layer) return x
    const min = Math.min(0, container.clientWidth - layer.scrollWidth)
    return Math.max(min, Math.min(0, x))
  }

  function onPointerDown(e: React.PointerEvent) {
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    drag.current = { active: true, startX: e.clientX, startTranslate: translateX, moved: 0 }
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!drag.current.active) return
    const dx = e.clientX - drag.current.startX
    drag.current.moved = Math.max(drag.current.moved, Math.abs(dx))
    setTranslateX(clamp(drag.current.startTranslate + dx))
  }

  function onPointerUp() {
    drag.current.active = false
  }

  function onClickCapture(e: React.MouseEvent) {
    if (drag.current.moved > 6) {
      e.preventDefault()
      e.stopPropagation()
    }
    drag.current.moved = 0
  }

  return (
    <div
      ref={containerRef}
      className={cn("relative touch-none select-none overflow-hidden cursor-grab active:cursor-grabbing", className)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
      onClickCapture={onClickCapture}
    >
      <div
        ref={layerRef}
        className="absolute -top-[30%] left-0 h-[160%] w-auto"
        style={{ transform: `translateX(${translateX}px)` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} draggable={false} className="h-full w-auto max-w-none select-none" />
      </div>
      <span className="pointer-events-none absolute bottom-2 right-2 z-10 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-medium text-white/80 backdrop-blur">
        <Move className="size-2.5" /> Drag to explore
      </span>
    </div>
  )
}

export default MineCardPanImage
