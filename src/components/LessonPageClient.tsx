"use client"

import { useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { ChevronRight, ChevronDown, BookOpen, Check } from "lucide-react"
import InteractiveCode from "@/components/InteractiveCode"
import DragDropExercise from "@/components/DragDropExercise"
import GameExercise from "@/components/GameExercise"
import { useUserStore } from "@/store/useUserStore"
import type { SectionConfig } from "@/config/lessonSections"

type GameQuestion = {
  question: string
  code?: string
  options: [string, string, string, string]
  correct: number
}

export type ExerciseForClient =
  | { id: string; type: "BUG_FIX"; task: string; hintText: string; xpReward: number; initialCode: string; correctCode: string }
  | { id: string; type: "DRAG_DROP"; task: string; hintText: string; xpReward: number; template: string; blanks: { id: string; answer: string }[]; options: string[] }
  | { id: string; type: "GAME"; task: string; hintText: string; xpReward: number; questions: GameQuestion[] }
  | { id: string; type: "PROJECT"; task: string }

export type TextBlock = { kind: "text"; id: string; order: number; title?: string; body: string }
export type ExerciseBlock = { kind: "exercise"; order: number } & ExerciseForClient
export type SectionBlock = TextBlock | ExerciseBlock

export type SectionWithExercises = SectionConfig & { blocks?: SectionBlock[] }

type Props = {
  sections: SectionWithExercises[]
  levelLabel: string
  goalText: string
  courseFlowText: string
}

type SectionStat = { total: number; done: number; complete: boolean }

// A node on the quest path — reflects done / current / upcoming state.
function SectionNode({
  complete,
  active,
  started,
  reduce,
}: {
  complete: boolean
  active: boolean
  started: boolean
  reduce: boolean
}) {
  const inner = complete
    ? "bg-orange-500 text-white"
    : active
      ? "bg-background border-2 border-orange-500 text-orange-500"
      : "bg-background border-2 border-black/15 dark:border-white/15 text-muted-foreground"

  return (
    <span className="relative flex size-8 shrink-0 items-center justify-center">
      {active && !reduce && (
        <motion.span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-orange-500/40"
          animate={{ scale: [1, 1.6], opacity: [0.5, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
        />
      )}
      <span className={`relative flex size-8 items-center justify-center rounded-full ${inner}`}>
        {complete ? (
          <Check className="size-4" />
        ) : active ? (
          <span className="size-2 rounded-full bg-orange-500" />
        ) : started ? (
          <span className="size-2 rounded-full bg-orange-500/50" />
        ) : (
          <span className="size-1.5 rounded-full bg-current opacity-40" />
        )}
      </span>
    </span>
  )
}

// Luminous separator — a soft glow wash instead of a hard rule.
function GlowDivider({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`relative h-8 ${className}`}>
      <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-linear-to-r from-transparent via-orange-500/30 to-transparent" />
      <div className="absolute left-1/2 top-1/2 h-14 w-2/3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-500/10 blur-3xl" />
    </div>
  )
}

export default function LessonPageClient({ sections, levelLabel, goalText, courseFlowText }: Props) {
  const reduce = useReducedMotion() ?? false
  const categories = Array.from(new Set(sections.map((s) => s.category)))
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "")
  const [openCategory, setOpenCategory] = useState(categories[0] ?? "")
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const completedIds = useUserStore((s) => s.completedIds)

  const activeSection = sections.find((s) => s.id === activeId) ?? sections[0]
  const currentIndex = sections.findIndex((s) => s.id === activeId)
  const nextSection = sections[currentIndex + 1]

  // Per-section exercise progress, derived from the store — drives the quest-map nodes.
  function sectionStats(section: SectionWithExercises): SectionStat {
    const ids = (section.blocks ?? []).filter((b) => b.kind === "exercise").map((b) => b.id)
    const done = ids.filter((id) => completedIds.includes(id)).length
    return { total: ids.length, done, complete: ids.length > 0 && done === ids.length }
  }

  // Whole-level progress for the page header.
  const lessonTotal = sections.reduce((n, s) => n + sectionStats(s).total, 0)
  const lessonDone = sections.reduce((n, s) => n + sectionStats(s).done, 0)
  const lessonPct = lessonTotal > 0 ? Math.round((lessonDone / lessonTotal) * 100) : 0

  function selectSection(id: string, category: string) {
    setActiveId(id)
    setOpenCategory(category)
    setMobileNavOpen(false)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const questMap = (
    <nav className="flex flex-col gap-5">
      {categories.map((category) => {
        const catSections = sections.filter((s) => s.category === category)
        const catTotal = catSections.reduce((n, s) => n + sectionStats(s).total, 0)
        const catDone = catSections.reduce((n, s) => n + sectionStats(s).done, 0)
        const pct = catTotal > 0 ? Math.round((catDone / catTotal) * 100) : 0
        const open = openCategory === category

        return (
          <div key={category} className="flex flex-col gap-2">
            <button
              type="button"
              className="group flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left transition hover:bg-muted/60 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/40 cursor-pointer"
              onClick={() => setOpenCategory(open ? "" : category)}
            >
              <span className="font-mono text-xs uppercase tracking-wider text-foreground">{category}</span>
              <span className="flex items-center gap-2">
                <span className="font-mono text-[10px] tabular-nums text-muted-foreground">{catDone}/{catTotal}</span>
                <ChevronRight
                  className={`w-4 h-4 text-muted-foreground transition-transform duration-300 ${open ? "rotate-90" : "rotate-0"}`}
                />
              </span>
            </button>

            {/* Category progress */}
            <div className="mx-2 h-0.5 overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
              <div className="h-full rounded-full bg-orange-500 transition-all duration-500" style={{ width: `${pct}%` }} />
            </div>

            <div
              className={`grid transition-all duration-300 ease-in-out ${
                open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div className="relative flex flex-col gap-1 pt-2">
                  {/* Dashed connector running through the nodes */}
                  <span aria-hidden="true" className="absolute left-6 top-4 bottom-4 border-l-2 border-dashed border-orange-500/25" />
                  {catSections.map((item) => {
                    const st = sectionStats(item)
                    const active = activeId === item.id
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => selectSection(item.id, category)}
                        className={`group relative z-1 flex items-center gap-3 rounded-lg px-1 py-1.5 text-left transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/40 cursor-pointer ${
                          active ? "bg-orange-500/10" : "hover:bg-muted/60"
                        }`}
                      >
                        <SectionNode complete={st.complete} active={active} started={st.done > 0} reduce={reduce} />
                        <span className="min-w-0 flex-1">
                          <span
                            className={`block truncate text-sm ${
                              active ? "font-semibold text-foreground" : st.complete ? "text-foreground" : "text-muted-foreground"
                            }`}
                          >
                            {item.title}
                          </span>
                          {st.total > 0 && (
                            <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
                              {st.done}/{st.total} done
                            </span>
                          )}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </nav>
  )

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      {/* Ambient backdrop — mirrors the landing's dot grid + orange glow */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 -right-24 h-136 w-136 bg-[radial-gradient(circle_at_center,rgba(249,115,22,0.07),transparent_70%)]" />
        <div className="absolute inset-0 opacity-40 bg-[radial-gradient(rgba(0,0,0,0.06)_1px,transparent_1px)] bg-size-[22px_22px] mask-[linear-gradient(to_bottom,black_25%,transparent_85%)]" />
      </div>

      {/* Lesson header band — full bleed, dissolves into the page with a warm glow */}
      <section className="relative">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-orange-500/20 to-transparent" />
        <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 py-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-sm text-muted-foreground">{`// ${levelLabel.toLowerCase()}`}</p>
              <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-balance lg:text-5xl">
                {levelLabel}
              </h1>
            </div>

            {/* Whole-level progress */}
            <div className="flex flex-col gap-2 sm:items-end">
              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                {lessonDone}/{lessonTotal} exercises · {lessonPct}% complete
              </span>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/5 sm:w-56 dark:bg-white/10">
                <motion.div
                  className="h-full origin-left rounded-full bg-orange-500"
                  initial={{ scaleX: reduce ? lessonPct / 100 : 0 }}
                  animate={{ scaleX: lessonPct / 100 }}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 110, damping: 18, delay: 0.2 }}
                  style={{ width: "100%" }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Body — open two-pane page, no wrapping cards */}
      <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6">
        <div className="flex gap-10">

          {/* Quest-map rail */}
          <aside className="hidden xl:block w-72 shrink-0 self-start sticky top-24 py-10 pr-8">
            <div aria-hidden="true" className="pointer-events-none absolute right-0 top-12 bottom-12 w-px bg-linear-to-b from-transparent via-orange-500/30 to-transparent" />
            <div aria-hidden="true" className="pointer-events-none absolute right-0 top-1/2 h-2/3 w-20 -translate-y-1/2 translate-x-1/2 rounded-full bg-orange-500/10 blur-3xl" />
            <p className="mb-5 font-mono text-sm text-muted-foreground">{"// quest map"}</p>
            {questMap}
          </aside>

          {/* Content stream */}
          <main className="min-w-0 flex-1 py-10">

            {/* Mobile section picker */}
            <div className="xl:hidden mb-8">
              <button
                type="button"
                onClick={() => setMobileNavOpen((v) => !v)}
                className="flex w-full items-center justify-between rounded-xl border border-black/10 dark:border-white/10 bg-background px-4 py-3 text-sm font-semibold text-foreground transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/40 cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-orange-500" />
                  <span className="truncate">{activeSection.title}</span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-300 ${
                    mobileNavOpen ? "rotate-180" : "rotate-0"
                  }`}
                />
              </button>

              <div
                className={`grid transition-all duration-300 ease-in-out ${
                  mobileNavOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="mt-3 border-l-2 border-orange-500/30 pl-4">{questMap}</div>
                </div>
              </div>
            </div>

            {/* Active section — re-keyed so each switch animates in */}
            <motion.div
              key={activeId}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
              transition={reduce ? { duration: 0.2 } : { type: "spring", stiffness: 140, damping: 20 }}
              className="space-y-10"
            >
              {/* Section heading */}
              <div>
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="font-mono text-xs text-muted-foreground">{"// section"}</p>
                    <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-balance text-foreground">
                      {activeSection.title}
                    </h2>
                  </div>
                  <span className="shrink-0 rounded-lg border border-orange-500/20 bg-orange-500/10 px-3 py-1.5 font-mono text-xs text-orange-700 dark:text-orange-400">
                    {activeSection.category}
                  </span>
                </div>
                <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">{activeSection.description}</p>
              </div>

              {!!activeSection.blocks?.length && <GlowDivider />}

              {/* Interleaved content + exercises */}
              {activeSection.blocks?.map((block) => {
                if (block.kind === "text") {
                  return (
                    <div key={block.id} className="relative pl-6">
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-1 bottom-1 w-0.5 rounded-full bg-linear-to-b from-orange-500 to-amber-400 shadow-[0_0_14px_2px_rgba(249,115,22,0.45)]"
                      />
                      {block.title && (
                        <div className="mb-3 flex items-center gap-2">
                          <span className="font-mono text-[11px] uppercase tracking-wider text-orange-600 dark:text-orange-400">note</span>
                          <h3 className="text-lg font-semibold text-foreground">{block.title}</h3>
                        </div>
                      )}
                      <p className="max-w-2xl text-base leading-8 text-muted-foreground whitespace-pre-wrap">{block.body}</p>
                    </div>
                  )
                }

                if (block.type === "BUG_FIX") {
                  const { id, task, hintText, xpReward, initialCode, correctCode } = block
                  return (
                    <InteractiveCode
                      key={id}
                      exercise={{ id, task, hintText, xpReward, initialCode, correctCode }}
                    />
                  )
                }
                if (block.type === "DRAG_DROP") {
                  const { id, task, hintText, xpReward, template, blanks, options } = block
                  return (
                    <DragDropExercise
                      key={id}
                      exercise={{ id, task, hintText, xpReward, template, blanks, options }}
                    />
                  )
                }
                if (block.type === "GAME") {
                  const { id, task, hintText, xpReward, questions } = block
                  return (
                    <GameExercise
                      key={id}
                      exercise={{ id, task, hintText, xpReward, questions }}
                    />
                  )
                }
                return (
                  <div key={block.id} className="relative pl-6 text-muted-foreground text-sm">
                    <span aria-hidden="true" className="absolute left-0 top-1 bottom-1 w-0.5 rounded-full bg-orange-500/30" />
                    Exercise type <strong>{block.type}</strong> — coming soon.
                  </div>
                )
              })}

              {/* What you'll learn */}
              {activeSection.details && (
                <>
                  <GlowDivider />
                  <div>
                    <p className="mb-4 font-mono text-xs text-muted-foreground">{"// what you'll learn"}</p>
                    <ul className="grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
                      {activeSection.details.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-muted-foreground">
                          <Check className="mt-1 size-4 shrink-0 text-orange-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              )}

              <GlowDivider />

              {/* Course flow / Goal */}
              <div className="relative grid gap-8 sm:grid-cols-2">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1 bottom-1 hidden w-px -translate-x-1/2 bg-linear-to-b from-transparent via-orange-500/25 to-transparent sm:block"
                />
                <div>
                  <p className="mb-2 font-mono text-xs text-muted-foreground">{"// course flow"}</p>
                  <p className="text-sm leading-7 text-muted-foreground">{courseFlowText}</p>
                </div>
                <div className="sm:pl-8">
                  <p className="mb-2 font-mono text-xs text-muted-foreground">{"// goal"}</p>
                  <p className="text-sm leading-7 text-muted-foreground">{goalText}</p>
                </div>
              </div>

              {/* Next lesson */}
              {nextSection && (
                <>
                  <GlowDivider />
                  <div className="flex justify-end">
                  <button
                    onClick={() => {
                      selectSection(nextSection.id, nextSection.category)
                    }}
                    className="group flex items-center gap-3 rounded-2xl bg-foreground px-6 py-4 text-background shadow-lg transition-all duration-300 hover:bg-orange-600 hover:text-white hover:shadow-[0_18px_40px_-16px_rgba(249,115,22,0.5)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50 cursor-pointer"
                  >
                    <div className="text-right">
                      <p className="font-mono text-[10px] uppercase tracking-widest opacity-60 group-hover:opacity-80">Next lesson</p>
                      <p className="font-bold">{nextSection.title}</p>
                    </div>
                    <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                  </button>
                  </div>
                </>
              )}
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  )
}
