"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { ExerciseType } from "@prisma/client"
import { lessons } from "@/config/lessonSections"
import DragDropEditor, { type DragDropContent } from "./DragDropEditor"
import GameEditor, { type GameContent } from "./GameEditor"
import { createExerciseAction, updateExerciseAction } from "@/app/actions/admin"

type ExerciseData = {
  id?: string
  lessonSlug: string
  sectionId: string
  type: ExerciseType
  order: number
  task: string
  hintText: string
  xpReward: number
  content: Record<string, unknown>
}

export default function ExerciseForm({ initial }: { initial?: ExerciseData }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState("")

  const [lessonSlug, setLessonSlug] = useState(initial?.lessonSlug ?? "frontEndLesson")
  const [sectionId, setSectionId] = useState(initial?.sectionId ?? "html5")
  const [type, setType] = useState<ExerciseType>(initial?.type ?? "BUG_FIX")
  const [order, setOrder] = useState(initial?.order ?? 0)
  const [task, setTask] = useState(initial?.task ?? "")
  const [hintText, setHintText] = useState(initial?.hintText ?? "")
  const [xpReward, setXpReward] = useState(initial?.xpReward ?? 50)

  const initBugFix = initial?.type === "BUG_FIX" ? (initial.content as { initialCode?: string; correctCode?: string }) : {}
  const [initialCode, setInitialCode] = useState(initBugFix.initialCode ?? "")
  const [correctCode, setCorrectCode] = useState(initBugFix.correctCode ?? "")

  const initDD = initial?.type === "DRAG_DROP" ? (initial.content as DragDropContent) : null
  const [dragDrop, setDragDrop] = useState<DragDropContent>(
    initDD ?? { template: "", blanks: [], options: [] }
  )

  const initGame: GameContent = initial?.type === "GAME"
    ? (initial.content as GameContent)
    : { questions: [] }
  const [gameContent, setGameContent] = useState<GameContent>(initGame)

  const initRaw = initial?.type === "PROJECT"
    ? JSON.stringify(initial.content, null, 2)
    : "{}"
  const [rawJson, setRawJson] = useState(initRaw)

  const currentLesson = lessons.find((l) => l.slug === lessonSlug)
  const sections = currentLesson?.sections ?? []

  function buildContent(): Record<string, unknown> {
    if (type === "BUG_FIX") return { initialCode, correctCode }
    if (type === "DRAG_DROP") return dragDrop
    if (type === "GAME") return gameContent
    try { return JSON.parse(rawJson) } catch { return {} }
  }

  // Returns an error message if the content is unsolvable, or null when it's valid.
  function validateContent(): string | null {
    if (!sectionId) return "Please select a section."

    if (type === "DRAG_DROP") {
      const templateIds = [...dragDrop.template.matchAll(/\{\{(blank-\d+)\}\}/g)].map((m) => m[1])
      if (templateIds.length === 0) return "Drag & Drop needs at least one {{blank-N}} placeholder in the template."

      const covered = new Set(dragDrop.blanks.map((b) => b.id))
      if (templateIds.some((id) => !covered.has(id))) {
        return 'Template has blanks that aren\'t set up yet. Click "Detect blanks from template".'
      }

      const noAnswer = dragDrop.blanks.find((b) => !b.answer.trim())
      if (noAnswer) return `Blank "${noAnswer.id}" has no correct answer.`

      const notDraggable = dragDrop.blanks.find((b) => !dragDrop.options.includes(b.answer))
      if (notDraggable) return `Answer "${notDraggable.answer}" must also be added as a draggable option, or the blank can't be solved.`
    }

    if (type === "GAME") {
      if (gameContent.questions.length === 0) return "Add at least one question."
      const blankQ = gameContent.questions.findIndex((q) => !q.question.trim())
      if (blankQ !== -1) return `Question ${blankQ + 1} has no text.`
      const emptyOpt = gameContent.questions.findIndex((q) => q.options.some((o) => !o.trim()))
      if (emptyOpt !== -1) return `Question ${emptyOpt + 1} has an empty option.`
    }

    return null
  }

  function handleSubmit() {
    setError("")
    const validationError = validateContent()
    if (validationError) { setError(validationError); return }

    const content = buildContent()
    startTransition(async () => {
      const payload = { lessonSlug, sectionId, type, order, task, hintText, xpReward, content }
      const result = initial?.id
        ? await updateExerciseAction(initial.id, payload)
        : await createExerciseAction(payload)

      if (result.success) {
        router.push("/admin/exercises")
      } else {
        setError("Failed to save exercise.")
      }
    })
  }

  const inputCls = "w-full rounded-lg border border-black/10 bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 dark:border-white/15"
  const labelCls = "mb-1 block text-sm font-medium text-foreground"

  return (
    <div className="max-w-2xl space-y-5 rounded-xl border border-black/10 bg-card p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_18px_40px_-28px_rgba(249,115,22,0.25)] dark:border-white/10">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Lesson</label>
          <select
            value={lessonSlug}
            onChange={(e) => { setLessonSlug(e.target.value); setSectionId("") }}
            className={inputCls}
          >
            {lessons.map((l) => <option key={l.slug} value={l.slug}>{l.label}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>Section</label>
          <select value={sectionId} onChange={(e) => setSectionId(e.target.value)} className={inputCls}>
            <option value="">— select —</option>
            {sections.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className={labelCls}>Type</label>
          <select value={type} onChange={(e) => setType(e.target.value as ExerciseType)} className={inputCls}>
            <option value="BUG_FIX">Bug Fix</option>
            <option value="DRAG_DROP">Drag & Drop</option>
            <option value="GAME">Game (scaffold)</option>
            <option value="PROJECT">Project (scaffold)</option>
          </select>
        </div>
        <div>
          <label className={labelCls}>Order</label>
          <input type="number" min={0} value={order} onChange={(e) => setOrder(Number(e.target.value))} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>XP Reward</label>
          <input type="number" min={1} value={xpReward} onChange={(e) => setXpReward(Number(e.target.value))} className={inputCls} />
        </div>
      </div>

      <div>
        <label className={labelCls}>Task description</label>
        <textarea rows={3} value={task} onChange={(e) => setTask(e.target.value)} className={inputCls} placeholder="Describe what the student needs to do..." />
      </div>

      <div>
        <label className={labelCls}>Hint text</label>
        <input type="text" value={hintText} onChange={(e) => setHintText(e.target.value)} className={inputCls} placeholder="Optional hint shown on request" />
      </div>

      <div className="border-t border-black/10 pt-5 dark:border-white/10">
        <p className="mb-3 text-sm font-semibold text-foreground">Exercise content</p>

        {type === "BUG_FIX" && (
          <div className="space-y-3">
            <div>
              <label className={labelCls}>Initial code (broken)</label>
              <textarea rows={6} value={initialCode} onChange={(e) => setInitialCode(e.target.value)} className={`${inputCls} font-mono`} />
            </div>
            <div>
              <label className={labelCls}>Correct code (solution)</label>
              <textarea rows={6} value={correctCode} onChange={(e) => setCorrectCode(e.target.value)} className={`${inputCls} font-mono`} />
            </div>
          </div>
        )}

        {type === "DRAG_DROP" && (
          <DragDropEditor value={dragDrop} onChange={setDragDrop} />
        )}

        {type === "GAME" && (
          <GameEditor value={gameContent} onChange={setGameContent} />
        )}

        {type === "PROJECT" && (
          <div>
            <label className={labelCls}>Content JSON (raw)</label>
            <textarea rows={6} value={rawJson} onChange={(e) => setRawJson(e.target.value)} className={`${inputCls} font-mono`} />
          </div>
        )}
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isPending}
          className="cursor-pointer rounded-lg bg-orange-500 px-5 py-2 text-sm font-semibold text-white shadow-[0_8px_24px_-10px_rgba(249,115,22,0.6)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-orange-600 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60"
        >
          {isPending ? "Saving..." : initial?.id ? "Update Exercise" : "Create Exercise"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/exercises")}
          className="cursor-pointer rounded-lg border border-black/10 px-5 py-2 text-sm font-medium text-foreground transition-all duration-200 hover:bg-black/5 active:scale-[0.98] dark:border-white/15 dark:hover:bg-white/5"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
