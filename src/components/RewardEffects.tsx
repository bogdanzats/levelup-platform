"use client"

import { useEffect, useState, type ReactNode } from "react"
import {
  animate,
  motion,
  useAnimationControls,
  useReducedMotion,
} from "framer-motion"
import { CheckCircle2 } from "lucide-react"

type IconType = React.ComponentType<{ className?: string }>
type ShakeControls = ReturnType<typeof useAnimationControls>

// Animated XP counter that ticks from 0 up to `value`. Respects reduced motion.
export function XpCountUp({ value, className }: { value: number; className?: string }) {
  const reduce = useReducedMotion() ?? false
  const [display, setDisplay] = useState(reduce ? value : 0)

  useEffect(() => {
    if (reduce) {
      setDisplay(value)
      return
    }
    const controls = animate(0, value, {
      duration: 0.9,
      ease: "easeOut",
      onUpdate: (v) => setDisplay(Math.round(v)),
    })
    return () => controls.stop()
  }, [value, reduce])

  return <span className={className}>{display}</span>
}

const SPARK_COLORS = ["bg-orange-400", "bg-orange-500", "bg-amber-300", "bg-orange-300"]

// Short radial burst of sparks for the reward moment. Renders nothing under reduced motion.
export function SparkBurst({ count = 16 }: { count?: number }) {
  const reduce = useReducedMotion() ?? false
  if (reduce) return null

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
      <div className="absolute top-1/2 left-1/2">
        {Array.from({ length: count }).map((_, i) => {
          const angle = (i / count) * Math.PI * 2
          const distance = 54 + (i % 4) * 22
          return (
            <motion.span
              key={i}
              className={`absolute h-2 w-2 rounded-[2px] ${SPARK_COLORS[i % SPARK_COLORS.length]}`}
              initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
              animate={{
                x: Math.cos(angle) * distance,
                y: Math.sin(angle) * distance,
                scale: 0,
                opacity: 0,
                rotate: 160,
              }}
              transition={{ duration: 0.65 + (i % 4) * 0.08, ease: "easeOut" }}
            />
          )
        })}
      </div>
    </div>
  )
}

// Celebratory banner shown when an exercise is solved / XP is claimed.
export function RewardBanner({
  xp,
  title = "Solved.",
  note,
}: {
  xp: number
  title?: string
  note?: string
}) {
  const reduce = useReducedMotion() ?? false

  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 10 }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
      transition={reduce ? { duration: 0.2 } : { type: "spring", stiffness: 320, damping: 17 }}
      className="relative mt-5 overflow-hidden rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5"
    >
      <SparkBurst />
      <div className="relative flex flex-wrap items-center gap-3">
        <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-400" />
        <div className="font-mono">
          <p className="font-bold text-emerald-300">{title}</p>
          {note && <p className="mt-0.5 text-xs text-emerald-400/70">{note}</p>}
        </div>
        <span className="ml-auto rounded-lg border border-orange-500/30 bg-orange-500/15 px-3 py-1.5 font-mono text-sm font-bold tabular-nums text-orange-300">
          +<XpCountUp value={xp} /> XP
        </span>
      </div>
    </motion.div>
  )
}

// Inline error banner with shake-friendly styling and a screen-reader announcement.
export function ErrorBanner({ message }: { message: string }) {
  const reduce = useReducedMotion() ?? false
  return (
    <motion.div
      role="alert"
      aria-live="assertive"
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="mt-5 flex items-center gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-5 font-mono text-sm font-semibold text-red-300"
    >
      {message}
    </motion.div>
  )
}

// Wrong-answer shake, gated behind reduced motion.
export function useShake() {
  const controls = useAnimationControls()
  const reduce = useReducedMotion() ?? false
  const shake = () => {
    if (reduce) return
    controls.start({
      x: [0, -9, 9, -7, 7, -4, 0],
      transition: { duration: 0.45, ease: "easeInOut" },
    })
  }
  return { controls, shake }
}

// Console-style dark shell shared by every exercise: staggered entrance + optional shake.
export function ExerciseFrame({
  shakeControls,
  children,
}: {
  shakeControls?: ShakeControls
  children: ReactNode
}) {
  const reduce = useReducedMotion() ?? false
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
      whileInView={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={reduce ? { duration: 0.2 } : { type: "spring", stiffness: 120, damping: 20 }}
      className="mt-8"
    >
      <motion.div
        animate={shakeControls}
        className="relative overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 p-7 shadow-[0_2px_4px_rgba(0,0,0,0.2),0_28px_60px_-24px_rgba(249,115,22,0.28)]"
      >
        {children}
      </motion.div>
    </motion.div>
  )
}

// Mono eyebrow + task line shared header for exercises.
export function TaskHeader({
  icon: Icon,
  label,
  task,
  reward,
}: {
  icon: IconType
  label: string
  task: string
  reward?: number
}) {
  return (
    <div className="mb-5 flex items-start gap-3 border-b border-white/10 pb-5">
      <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl bg-orange-500/15 text-orange-400">
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-mono text-xs text-zinc-500">{label}</p>
        <p className="mt-1 leading-relaxed text-zinc-200">{task}</p>
      </div>
      {reward != null && (
        <span className="shrink-0 rounded-lg border border-orange-500/30 bg-orange-500/10 px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-orange-300">
          +{reward} XP
        </span>
      )}
    </div>
  )
}

// Persisted "already completed" state for an exercise revisited in a later session.
export function CompletedCard({
  icon,
  label,
  task,
}: {
  icon: IconType
  label: string
  task: string
}) {
  return (
    <ExerciseFrame>
      <TaskHeader icon={icon} label={label} task={task} />
      <div
        role="status"
        className="flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 font-mono font-bold text-emerald-300"
      >
        <CheckCircle2 className="h-6 w-6 shrink-0" />
        Completed
        <span className="ml-auto rounded-lg border border-orange-500/20 bg-orange-500/10 px-2.5 py-1 text-xs text-orange-300">
          XP earned
        </span>
      </div>
    </ExerciseFrame>
  )
}
