"use client"

import { useEffect, useRef, useState } from "react"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type Variants,
} from "framer-motion"
import { useUserStore } from "@/store/useUserStore"

const XP_PER_LEVEL = 100
// Natural ribbon length (px) and the drag distance at which it tears
const RIBBON_LENGTH = 100
const TEAR_DISTANCE = 110

type PlayerStats = {
  name: string
  subtitle: string
  initials: string
  level: number
  xpInLevel: number
  totalXp: number
  exercises: number
}

const DEMO_STATS: PlayerStats = {
  name: "new_player",
  subtitle: "Fullstack roadmap",
  initials: "DEV",
  level: 1,
  xpInLevel: 7,
  totalXp: 7,
  exercises: 0,
}

function usePlayerStats(): PlayerStats {
  const isLoaded = useUserStore((s) => s.isLoaded)
  const name = useUserStore((s) => s.name)
  const email = useUserStore((s) => s.email)
  const xp = useUserStore((s) => s.xp)
  const level = useUserStore((s) => s.level)
  const completedIds = useUserStore((s) => s.completedIds)

  if (!isLoaded) return DEMO_STATS

  const displayName = name?.trim() || "player"
  return {
    name: displayName,
    subtitle: email ?? "Fullstack roadmap",
    initials: displayName.replace(/[^a-zA-Z0-9]/g, "").slice(0, 3).toUpperCase() || "DEV",
    level,
    xpInLevel: xp % XP_PER_LEVEL,
    totalXp: xp,
    exercises: completedIds.length,
  }
}

function HudCardBody({ stats, reducedMotion }: { stats: PlayerStats; reducedMotion: boolean }) {
  const progress = Math.min(stats.xpInLevel / XP_PER_LEVEL, 1)

  return (
    <>
      {/* Player row */}
      <div className="flex items-center gap-3">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-orange-500/15 font-mono text-sm font-bold text-orange-600 dark:text-orange-400">
          {stats.initials}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-mono text-sm font-semibold">{stats.name}</p>
          <p className="truncate text-xs text-muted-foreground">{stats.subtitle}</p>
        </div>
        <span className="rounded-md bg-zinc-900 px-2 py-1 font-mono text-xs font-bold tabular-nums text-white dark:bg-white dark:text-zinc-900">
          LVL {stats.level}
        </span>
      </div>

      {/* XP bar */}
      <div className="mt-6">
        <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
          <span>XP</span>
          <span className="tabular-nums">
            {stats.xpInLevel} / {XP_PER_LEVEL}
          </span>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-orange-500/15">
          <motion.div
            className="h-full w-full origin-left rounded-full bg-orange-500"
            initial={{ scaleX: reducedMotion ? progress : 0 }}
            animate={{ scaleX: progress }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 110, damping: 18, delay: 0.3 }
            }
          />
        </div>
      </div>

      {/* Stats */}
      <div className="mt-6 space-y-2 border-t border-black/5 pt-4 font-mono text-xs dark:border-white/10">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">total xp</span>
          <span className="tabular-nums">{stats.totalXp} XP</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">exercises done</span>
          <span className="tabular-nums">{stats.exercises}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">next level in</span>
          <span className="tabular-nums">{XP_PER_LEVEL - stats.xpInLevel} XP</span>
        </div>
      </div>
    </>
  )
}

export default function HeroHud() {
  const reducedMotion = useReducedMotion() ?? false
  const stats = usePlayerStats()

  const cardRef = useRef<HTMLDivElement>(null)
  const dockRef = useRef<HTMLDivElement>(null)
  const wasDragged = useRef(false)
  const isDragging = useRef(false)
  const [docked, setDocked] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [torn, setTorn] = useState(false)

  // Badge drag offset; the ribbon stretches and tilts toward the badge's anchor point
  const dragX = useMotionValue(0)
  const dragY = useMotionValue(0)
  const ribbonHeight = useTransform([dragX, dragY], ([dx, dy]: number[]) =>
    Math.hypot(dx, RIBBON_LENGTH + dy)
  )
  const ribbonAngle = useTransform(
    [dragX, dragY],
    // CSS rotation is clockwise: a positive angle swings the ribbon's bottom toward -x,
    // so the x offset must be negated to point the ribbon at the badge
    ([dx, dy]: number[]) => Math.atan2(-dx, RIBBON_LENGTH + dy) * (180 / Math.PI)
  )
  const dragDistance = useTransform([dragX, dragY], ([dx, dy]: number[]) =>
    Math.hypot(dx, dy)
  )

  // Tear the ribbon when over-stretched mid-drag; re-attach once the badge snaps home
  useMotionValueEvent(dragDistance, "change", (d) => {
    if (isDragging.current) {
      if (d > TEAR_DISTANCE) setTorn(true)
    } else if (d < 8) {
      setTorn(false)
    }
  })

  // Dock the HUD as a badge once the hero card is mostly scrolled out of view
  useEffect(() => {
    const el = cardRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        const isDocked = entry.intersectionRatio < 0.2
        setDocked(isDocked)
        // The expanded panel only exists while docked; reset it on the way back up
        if (!isDocked) setExpanded(false)
      },
      { threshold: [0, 0.2, 0.6] }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Close the expanded panel on Escape or on clicks outside the dock
  useEffect(() => {
    if (!expanded) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(false)
    }
    const onPointerDown = (e: PointerEvent) => {
      if (dockRef.current && !dockRef.current.contains(e.target as Node)) setExpanded(false)
    }
    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("pointerdown", onPointerDown)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("pointerdown", onPointerDown)
    }
  }, [expanded])

  const cardVariants: Variants = {
    hidden: reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 },
    visible: {
      opacity: 1,
      scale: 1,
      x: 0,
      y: 0,
      rotateX: 0,
      transition: reducedMotion
        ? { duration: 0.2 }
        : { type: "spring", stiffness: 160, damping: 20 },
    },
    hover: reducedMotion
      ? {}
      : {
          scale: 1.04,
          x: -8,
          y: 8,
          transition: { type: "spring", stiffness: 260, damping: 20 },
        },
    // Fold up like a postcard before handing over to the docked badge
    folded: reducedMotion
      ? { opacity: 0, transition: { duration: 0.2 } }
      : { opacity: 0, rotateX: -78, y: -24, scale: 0.9, transition: { duration: 0.4, ease: "easeIn" } },
  }

  const chipVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, x: 0, y: 0, rotate: -3 },
    hover: reducedMotion
      ? {}
      : {
          x: 18,
          y: -14,
          rotate: -10,
          transition: { type: "spring", stiffness: 300, damping: 18 },
        },
    folded: { opacity: 0 },
  }

  return (
    <>
      {/* Hero HUD card */}
      <motion.div
        ref={cardRef}
        className={`relative mx-auto w-full max-w-sm lg:rotate-2 ${docked ? "pointer-events-none" : ""}`}
        style={{ transformPerspective: 800, transformOrigin: "top center" }}
        variants={cardVariants}
        initial="hidden"
        animate={docked ? "folded" : "visible"}
        whileHover="hover"
        aria-hidden={docked}
      >
        {/* Secondary chip card peeking out behind the HUD; slides further out on hover */}
        <motion.div
          aria-hidden="true"
          variants={chipVariants}
          className="absolute -top-4 -right-3 -z-10 rounded-lg border border-orange-500/20 bg-orange-500/10 px-3 py-1.5 font-mono text-sm font-semibold text-orange-600 shadow-[0_8px_20px_-10px_rgba(249,115,22,0.35)] dark:text-orange-400"
        >
          +100 XP
        </motion.div>

        <div className="rounded-2xl border border-black/10 bg-card p-6 shadow-[0_1px_2px_rgba(0,0,0,0.06),0_16px_40px_-12px_rgba(249,115,22,0.22)] dark:border-white/10">
          <HudCardBody stats={stats} reducedMotion={reducedMotion} />
        </div>
      </motion.div>

      {/* Docked badge hanging on a ribbon, top-right */}
      <AnimatePresence>
        {docked && (
          <motion.div
            key="hud-dock"
            className="fixed top-0 right-4 z-5 sm:right-8"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -90 }}
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, transition: { type: "spring", stiffness: 170, damping: 19 } }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -90, transition: { duration: 0.25 } }
            }
          >
            <div ref={dockRef} className="relative flex flex-col items-center">
              {/* Spacer reserving the ribbon's natural length in the layout */}
              <div aria-hidden="true" style={{ height: RIBBON_LENGTH }} />
              {/* Ribbon: stretches and tilts toward the dragged badge, tears when over-stretched */}
              <motion.div
                aria-hidden="true"
                className="absolute top-0 left-1/2 w-[3px] origin-top bg-linear-to-b from-orange-500/40 via-orange-500/60 to-orange-500"
                style={{ x: "-50%", height: ribbonHeight, rotate: ribbonAngle }}
                animate={{ opacity: torn ? 0 : 1, scaleY: torn ? 0.2 : 1 }}
                transition={
                  torn
                    ? { duration: 0.12, ease: "easeIn" }
                    : reducedMotion
                      ? { duration: 0.15 }
                      : { type: "spring", stiffness: 280, damping: 22 }
                }
              />
              <AnimatePresence mode="popLayout" initial={false}>
                {expanded ? (
                  <motion.div
                    key="panel"
                    className="relative"
                    style={{ transformOrigin: "top center" }}
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      transition: reducedMotion
                        ? { duration: 0.15 }
                        : { type: "spring", stiffness: 220, damping: 20 },
                    }}
                    exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.15 } }}
                  >
                    <div className="w-72 rounded-2xl border border-black/10 bg-card p-5 shadow-[0_2px_4px_rgba(0,0,0,0.08),0_24px_48px_-12px_rgba(249,115,22,0.3)] sm:w-80 dark:border-white/10">
                      <HudCardBody stats={stats} reducedMotion={reducedMotion} />
                    </div>
                    <button
                      type="button"
                      onClick={() => setExpanded(false)}
                      aria-label="Close player card"
                      className="absolute -top-2 -left-2 flex size-6 cursor-pointer items-center justify-center rounded-full bg-zinc-900 text-[10px] text-white shadow-md transition-transform hover:scale-110 dark:bg-white dark:text-zinc-900"
                    >
                      ✕
                    </button>
                  </motion.div>
                ) : (
                  <motion.button
                    key="badge"
                    type="button"
                    aria-label={`Open player card — level ${stats.level}`}
                    aria-expanded={expanded}
                    className="flex cursor-pointer items-center gap-2 rounded-xl border border-black/10 bg-card py-2 pr-3 pl-2 shadow-[0_2px_4px_rgba(0,0,0,0.08),0_14px_28px_-10px_rgba(249,115,22,0.4)] active:cursor-grabbing dark:border-white/10"
                    style={{ x: dragX, y: dragY, transformOrigin: "top center" }}
                    drag
                    dragSnapToOrigin
                    dragElastic={0.4}
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={
                      reducedMotion
                        ? { opacity: 1, scale: 1 }
                        : { opacity: 1, scale: 1, rotate: [2, -2, 2] }
                    }
                    exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.15 } }}
                    transition={
                      reducedMotion
                        ? { duration: 0.2 }
                        : { rotate: { duration: 4.5, ease: "easeInOut", repeat: Infinity } }
                    }
                    whileHover={reducedMotion ? undefined : { scale: 1.06 }}
                    whileTap={reducedMotion ? undefined : { scale: 0.96 }}
                    onTapStart={() => {
                      wasDragged.current = false
                    }}
                    onDragStart={() => {
                      wasDragged.current = true
                      isDragging.current = true
                    }}
                    onDragEnd={() => {
                      isDragging.current = false
                    }}
                    onTap={() => {
                      if (!wasDragged.current) setExpanded(true)
                    }}
                  >
                    <span className="flex size-8 items-center justify-center rounded-lg bg-orange-500/15 font-mono text-xs font-bold text-orange-600 dark:text-orange-400">
                      {stats.initials}
                    </span>
                    <span className="flex flex-col items-start">
                      <span className="font-mono text-xs font-bold tabular-nums">
                        LVL {stats.level}
                      </span>
                      <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
                        {stats.xpInLevel}/{XP_PER_LEVEL} XP
                      </span>
                    </span>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
