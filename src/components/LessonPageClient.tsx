"use client"

import { useState } from "react"
import { ChevronRight, ChevronDown, BookOpen } from "lucide-react"
import InteractiveCode from "@/components/InteractiveCode"
import DragDropExercise from "@/components/DragDropExercise"
import GameExercise from "@/components/GameExercise"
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

export default function LessonPageClient({ sections, levelLabel, goalText, courseFlowText }: Props) {
  const categories = Array.from(new Set(sections.map((s) => s.category)))
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "")
  const [openCategory, setOpenCategory] = useState(categories[0] ?? "")
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const activeSection = sections.find((s) => s.id === activeId) ?? sections[0]
  const currentIndex = sections.findIndex((s) => s.id === activeId)
  const nextSection = sections[currentIndex + 1]

  function selectSection(id: string, category: string) {
    setActiveId(id)
    setOpenCategory(category)
    setMobileNavOpen(false)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const sidebarContent = (
    <>
      {categories.map((category) => (
        <div key={category} className="flex flex-col gap-2">
          <button
            type="button"
            className="flex w-full items-center justify-between rounded-2xl bg-muted px-4 py-3 text-left text-sm font-semibold text-foreground hover:bg-accent transition-colors cursor-pointer"
            onClick={() => setOpenCategory(openCategory === category ? "" : category)}
          >
            <span>{category}</span>
            <ChevronRight
              className={`w-4 h-4 text-muted-foreground transition-transform duration-300 ${
                openCategory === category ? "rotate-90" : "rotate-0"
              }`}
            />
          </button>
          <div
            className={`grid transition-all duration-300 ease-in-out ${
              openCategory === category ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              <div className="flex flex-col gap-1 px-2 pb-2">
                {sections
                  .filter((s) => s.category === category)
                  .map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`block w-full cursor-pointer rounded-2xl px-4 py-2 text-left text-sm transition-colors duration-200 ${
                        activeId === item.id ? "bg-orange-500 text-white" : "text-foreground hover:bg-muted"
                      }`}
                      onClick={() => selectSection(item.id, category)}
                    >
                      {item.title}
                    </button>
                  ))}
              </div>
            </div>
          </div>
        </div>
      ))}
    </>
  )

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex gap-4 px-2 py-8 w-full max-w-[1500px] mx-auto">

        {/* Desktop sidebar */}
        <aside className="hidden xl:flex w-72 shrink-0 flex-col gap-4 self-start sticky top-8 rounded-3xl border border-border bg-card p-5 shadow-sm">
          <div className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Course outline
          </div>
          {sidebarContent}
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0">

          {/* Mobile nav dropdown */}
          <div className="xl:hidden mb-4">
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="flex w-full items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 text-sm font-semibold text-foreground shadow-sm cursor-pointer"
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
                <div className="mt-2 rounded-2xl border border-border bg-card p-4 shadow-sm flex flex-col gap-3">
                  {sidebarContent}
                </div>
              </div>
            </div>
          </div>

          {/* Content card */}
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-orange-500">{levelLabel}</p>
                <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground">
                  {activeSection.title}
                </h1>
              </div>
              <div className="rounded-2xl bg-orange-50 px-4 py-2 text-sm font-semibold text-orange-600 shrink-0">
                {activeSection.category}
              </div>
            </div>

            <div className="space-y-6">
              <p className="text-base leading-7 text-muted-foreground">{activeSection.description}</p>

              {activeSection.blocks?.map((block) => {
                if (block.kind === "text") {
                  return (
                    <div key={block.id} className="rounded-2xl bg-muted border border-border p-6">
                      {block.title && (
                        <h3 className="text-lg font-semibold text-foreground mb-3">{block.title}</h3>
                      )}
                      <p className="text-base leading-7 text-muted-foreground whitespace-pre-wrap">{block.body}</p>
                    </div>
                  )
                }

                if (block.type === "BUG_FIX") {
                  const { id, task, hintText, initialCode, correctCode } = block
                  return (
                    <InteractiveCode
                      key={id}
                      exercise={{ id, task, hintText, initialCode, correctCode }}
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
                  <div key={block.id} className="mt-4 rounded-2xl border border-border p-5 text-muted-foreground text-sm">
                    Exercise type <strong>{block.type}</strong> — coming soon.
                  </div>
                )
              })}

              {activeSection.details && (
                <div className="rounded-3xl bg-muted p-5">
                  <h2 className="text-lg font-semibold text-foreground mb-3">What you will learn</h2>
                  <ul className="space-y-2 pl-4 text-muted-foreground">
                    {activeSection.details.map((item) => (
                      <li key={item} className="list-disc">{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-muted p-5">
                  <h3 className="font-semibold text-foreground mb-2">Course flow</h3>
                  <p className="text-sm leading-6 text-muted-foreground">{courseFlowText}</p>
                </div>
                <div className="rounded-3xl bg-muted p-5">
                  <h3 className="font-semibold text-foreground mb-2">Goal</h3>
                  <p className="text-sm leading-6 text-muted-foreground">{goalText}</p>
                </div>
              </div>

              {nextSection && (
                <div className="mt-12 border-t border-border pt-8 flex justify-end">
                  <button
                    onClick={() => {
                      selectSection(nextSection.id, nextSection.category)
                    }}
                    className="group cursor-pointer flex items-center gap-3 rounded-2xl bg-foreground px-6 py-4 text-background hover:bg-orange-600 hover:text-white transition-all duration-300 shadow-lg hover:shadow-orange-200"
                  >
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-widest opacity-60 group-hover:opacity-80">Next Lesson</p>
                      <p className="font-bold">{nextSection.title}</p>
                    </div>
                    <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
