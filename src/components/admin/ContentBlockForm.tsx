"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { lessons } from "@/config/lessonSections"
import { createContentBlockAction, updateContentBlockAction } from "@/app/actions/admin"

type BlockData = {
  id?: string
  lessonSlug: string
  sectionId: string
  order: number
  title?: string
  body: string
}

export default function ContentBlockForm({ initial }: { initial?: BlockData }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState("")

  const [lessonSlug, setLessonSlug] = useState(initial?.lessonSlug ?? "frontEndLesson")
  const [sectionId, setSectionId] = useState(initial?.sectionId ?? "")
  const [order, setOrder] = useState(initial?.order ?? 0)
  const [title, setTitle] = useState(initial?.title ?? "")
  const [body, setBody] = useState(initial?.body ?? "")

  const currentLesson = lessons.find((l) => l.slug === lessonSlug)
  const sections = currentLesson?.sections ?? []

  function handleSubmit() {
    setError("")
    if (!sectionId) { setError("Please select a section."); return }
    if (!body.trim()) { setError("Body cannot be empty."); return }

    startTransition(async () => {
      const payload = {
        lessonSlug,
        sectionId,
        order,
        title: title.trim() || undefined,
        body: body.trim(),
      }
      const result = initial?.id
        ? await updateContentBlockAction(initial.id, payload)
        : await createContentBlockAction(payload)

      if (result.success) {
        router.push("/admin/content-blocks")
      } else {
        setError("Failed to save content block.")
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

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Order</label>
          <input
            type="number"
            min={0}
            value={order}
            onChange={(e) => setOrder(Number(e.target.value))}
            className={inputCls}
          />
          <p className="text-xs text-muted-foreground mt-1">Controls position relative to exercises in the same section.</p>
        </div>
        <div>
          <label className={labelCls}>Title <span className="font-normal text-muted-foreground">(optional)</span></label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputCls}
            placeholder="e.g. Why this matters"
          />
        </div>
      </div>

      <div>
        <label className={labelCls}>Body</label>
        <textarea
          rows={8}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className={inputCls}
          placeholder="Write the explanatory text for this block. Plain text or markdown-style formatting."
        />
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isPending}
          className="cursor-pointer rounded-lg bg-orange-500 px-5 py-2 text-sm font-semibold text-white shadow-[0_8px_24px_-10px_rgba(249,115,22,0.6)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-orange-600 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60"
        >
          {isPending ? "Saving..." : initial?.id ? "Update Block" : "Create Block"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/content-blocks")}
          className="cursor-pointer rounded-lg border border-black/10 px-5 py-2 text-sm font-medium text-foreground transition-all duration-200 hover:bg-black/5 active:scale-[0.98] dark:border-white/15 dark:hover:bg-white/5"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
