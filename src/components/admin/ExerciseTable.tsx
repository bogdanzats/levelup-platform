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

const TYPE_COLORS: Record<string, string> = {
  BUG_FIX: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  DRAG_DROP: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
  GAME: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  PROJECT: "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
}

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
      <div className="bg-card rounded-xl shadow-sm border border-border p-10 text-center text-muted-foreground text-sm">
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
        <div key={slug} className="bg-card rounded-xl shadow-sm border border-border overflow-hidden">
          <div className="px-4 py-3 bg-muted border-b border-border">
            <h3 className="font-semibold text-foreground text-sm">{getLessonLabel(slug)}</h3>
          </div>
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide border-b border-border">
                <th className="py-2 px-4">Section</th>
                <th className="py-2 px-4">Type</th>
                <th className="py-2 px-4">Task</th>
                <th className="py-2 px-4">XP</th>
                <th className="py-2 px-4">Order</th>
                <th className="py-2 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {exs.map((ex) => (
                <tr key={ex.id} className="border-b border-border text-sm last:border-0">
                  <td className="py-3 px-4 text-muted-foreground text-xs">{getSectionTitle(ex.lessonSlug, ex.sectionId)}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${TYPE_COLORS[ex.type] ?? ""}`}>
                      {TYPE_LABELS[ex.type] ?? ex.type}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-foreground max-w-xs truncate">{ex.task}</td>
                  <td className="py-3 px-4 text-foreground">{ex.xpReward}</td>
                  <td className="py-3 px-4 text-muted-foreground">{ex.order}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/exercises/${ex.id}/edit`}
                        className="p-1.5 text-muted-foreground hover:text-orange-500 transition-colors"
                      >
                        <Pencil size={14} />
                      </Link>
                      {confirmId === ex.id ? (
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-red-500">Sure?</span>
                          <button
                            disabled={isPending}
                            onClick={() => handleDelete(ex.id)}
                            className="text-red-500 hover:text-red-600 text-xs font-semibold cursor-pointer"
                          >
                            Yes
                          </button>
                          <button onClick={() => setConfirmId(null)} className="text-muted-foreground text-xs cursor-pointer">No</button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmId(ex.id)}
                          className="p-1.5 text-muted-foreground/40 hover:text-red-500 transition-colors"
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
      ))}
    </div>
  )
}
