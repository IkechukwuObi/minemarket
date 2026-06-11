"use client"

import { useEffect } from "react"
import { motion, useSpring, useTransform, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

type AnimatedCounterProps = {
  value: number
  duration?: number
  className?: string
  decimals?: number
  prefix?: string
  suffix?: string
}

/** Counts up from 0 to `value` on mount. Falls back to the static value when the
 *  user prefers reduced motion. Adapted from a 21st.dev/Magic component to use
 *  this project's `motion/react` + `cn`. */
export function AnimatedCounter({
  value = 0,
  duration = 1.6,
  className,
  decimals = 0,
  prefix = "",
  suffix = "",
}: AnimatedCounterProps) {
  const reduce = useReducedMotion()
  const spring = useSpring(0, { duration: duration * 1000, bounce: 0 })
  const display = useTransform(spring, (current) => prefix + current.toFixed(decimals) + suffix)

  useEffect(() => {
    spring.set(value)
  }, [spring, value])

  if (reduce) {
    return <span className={cn("tabular-nums", className)}>{prefix + value.toFixed(decimals) + suffix}</span>
  }

  return <motion.span className={cn("tabular-nums", className)}>{display}</motion.span>
}
