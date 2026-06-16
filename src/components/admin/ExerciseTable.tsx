"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { Pencil, Trash2 } from "lucide-react"
import { deleteExerciseAction } from "@/app/actions/admin"
import { lessons } from "@/config/lessonSections"
import type { Exercise } from "@prisma/client"

const TYPE_LABELS: Record<string, string> = {
  BUG_FIX: "Bug Fix",
  DRAG_DROP: "Drag & Drop",
  GAME: "Game",
  PROJECT: "Project",
}

// One calm, consistent badge for every type — labels carry the meaning, not colour.
const typeBadge = "inline-block rounded-md border border-black/10 bg-black/5 px-2 py-0.5 font-mono text-xs font-medium text-foreground dark:border-white/10 dark:bg-white/10"

function getLessonLabel(slug: string) {
  return lessons.find((l) => l.slug === slug)?.label ?? slug
}

function getSectionTitle(lessonSlug: string, sectionId: string) {
  const lesson = lessons.find((l) => l.slug === lessonSlug)
  return lesson?.sections.find((s) => s.id === sectionId)?.title ?? sectionId
}

export default function ExerciseTable({ initialExercises }: { initialExercises: Exercise[] }) {
  const [exercises, setExercises] = useState(initialExercises)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleDelete(id: string) {
    startTransition(async () => {
      await deleteExerciseAction(id)
      setExercises((prev) => prev.filter((e) => e.id !== id))
      setConfirmId(null)
    })
  }

  if (exercises.length === 0) {
    return (
      <div className="rounded-xl border border-black/10 bg-card p-10 text-center text-sm text-muted-foreground dark:border-white/10">
        No exercises yet. Click &quot;Add Exercise&quot; to create one.
      </div>
    )
  }

  const grouped = exercises.reduce<Record<string, Exercise[]>>((acc, ex) => {
    if (!acc[ex.lessonSlug]) acc[ex.lessonSlug] = []
    acc[ex.lessonSlug].push(ex)
    return acc
  }, {})

  return (
    <div className="space-y-6">
      {Object.entries(grouped).map(([slug, exs]) => (
        <div key={slug} className="overflow-hidden rounded-xl border border-black/10 bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04),0_18px_40px_-28px_rgba(249,115,22,0.25)] dark:border-white/10">
          <div className="border-b border-black/10 bg-black/3 px-4 py-3 dark:border-white/10 dark:bg-white/3">
            <h3 className="text-sm font-semibold text-foreground">{getLessonLabel(slug)}</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-black/10 text-left font-mono text-xs font-semibold uppercase tracking-wide text-muted-foreground dark:border-white/10">
                  <th className="px-4 py-2">Section</th>
                  <th className="px-4 py-2">Type</th>
                  <th className="px-4 py-2">Task</th>
                  <th className="px-4 py-2">XP</th>
                  <th className="px-4 py-2">Order</th>
                  <th className="px-4 py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {exs.map((ex) => (
                  <tr key={ex.id} className="border-b border-black/5 text-sm transition-colors last:border-0 hover:bg-black/2 dark:border-white/5 dark:hover:bg-white/2">
                    <td className="px-4 py-3 text-xs text-muted-foreground">{getSectionTitle(ex.lessonSlug, ex.sectionId)}</td>
                    <td className="px-4 py-3">
                      <span className={typeBadge}>{TYPE_LABELS[ex.type] ?? ex.type}</span>
                    </td>
                    <td className="max-w-xs truncate px-4 py-3 text-foreground">{ex.task}</td>
                    <td className="px-4 py-3 font-mono text-foreground tabular-nums">{ex.xpReward}</td>
                    <td className="px-4 py-3 font-mono text-muted-foreground tabular-nums">{ex.order}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Link
                          href={`/admin/exercises/${ex.id}/edit`}
                          className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-all duration-200 hover:bg-black/5 hover:text-orange-500 active:scale-95 dark:hover:bg-white/10"
                        >
                          <Pencil size={14} />
                        </Link>
                        {confirmId === ex.id ? (
                          <div className="flex items-center gap-1.5 pl-1">
                            <span className="text-xs text-red-500">Sure?</span>
                            <button
                              disabled={isPending}
                              onClick={() => handleDelete(ex.id)}
                              className="cursor-pointer text-xs font-semibold text-red-500 transition-colors hover:text-red-600"
                            >
                              Yes
                            </button>
                            <button onClick={() => setConfirmId(null)} className="cursor-pointer text-xs text-muted-foreground transition-colors hover:text-foreground">No</button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmId(ex.id)}
                            className="flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground/40 transition-all duration-200 hover:bg-black/5 hover:text-red-500 active:scale-95 dark:hover:bg-white/10"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  )
}
