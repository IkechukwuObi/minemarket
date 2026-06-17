"use client"

import Link from "next/link"
import { motion } from "motion/react"
import { ShieldCheck, BadgePercent, MapPin, ArrowRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { CommodityTicker } from "@/components/marketing/CommodityTicker"

const ease = [0.22, 1, 0.36, 1] as const

export function Hero() {
  return (
    <section className="relative isolate flex min-h-[92vh] flex-col overflow-hidden bg-obsidian text-white">
      {/* Cinematic mining footage */}
      <video
        className="absolute inset-0 -z-10 size-full object-cover opacity-70 slow-zoom"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/img/scenes/hero.jpg"
        aria-hidden
      >
        <source src="/hero-mine.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-obsidian via-obsidian/55 to-obsidian/35" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-obsidian/80 via-transparent to-transparent" />

      {/* Editorial content — anchored low, generous air */}
      <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-6 pb-16 pt-32 sm:px-8">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
          className="text-xs font-semibold uppercase tracking-[0.4em] text-gold"
        >
          South Africa&apos;s Verified Mining Marketplace
        </motion.p>

        <h1 className="font-mega mt-6 max-w-[14ch] text-[18vw] leading-[0.86] text-white sm:text-[12vw] lg:text-[9.5rem]">
          <motion.span
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.12, ease }}
            className="block"
          >
            The floor for
          </motion.span>
          <motion.span
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.26, ease }}
            className="block"
          >
            African <span className="ore-text">minerals</span>
          </motion.span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.45, ease }}
          className="mt-7 max-w-2xl text-lg leading-relaxed text-white/80 sm:text-xl"
        >
          OreDesk connects verified South African mine operators with buyers and investors
          across every mineral. Real listings, screened counterparties, no broker markup.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6, ease }}
          className="mt-9 flex flex-wrap items-center gap-4"
        >
          <Button asChild className="h-12 bg-gold px-8 text-base font-semibold text-navy hover:bg-gold-light">
            <Link href="/founding-mines">
              Join as a Founding Mine <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-12 border-white/25 bg-white/5 px-8 text-base text-white backdrop-blur hover:bg-white/10 hover:text-white"
          >
            <Link href="/mines">Browse the marketplace</Link>
          </Button>
        </motion.div>

        <motion.ul
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/75"
        >
          <li className="flex items-center gap-2"><ShieldCheck className="size-4 text-gold" /> Verified, trust-first</li>
          <li className="flex items-center gap-2"><BadgePercent className="size-4 text-gold" /> 0% commission</li>
          <li className="flex items-center gap-2"><MapPin className="size-4 text-gold" /> SA-first, all minerals</li>
        </motion.ul>
      </div>

      {/* Live commodity ticker */}
      <div className="relative border-t border-white/10 bg-black/40 backdrop-blur">
        <div className="mx-auto max-w-7xl">
          <CommodityTicker />
        </div>
      </div>
    </section>
  )
}

export default Hero
