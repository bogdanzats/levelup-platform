"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { Pencil, Trash2 } from "lucide-react"
import { deleteContentBlockAction } from "@/app/actions/admin"
import { lessons } from "@/config/lessonSections"
import type { ContentBlock } from "@prisma/client"

function getLessonLabel(slug: string) {
  return lessons.find((l) => l.slug === slug)?.label ?? slug
}

function getSectionTitle(lessonSlug: string, sectionId: string) {
  const lesson = lessons.find((l) => l.slug === lessonSlug)
  return lesson?.sections.find((s) => s.id === sectionId)?.title ?? sectionId
}

export default function ContentBlockTable({ initialBlocks }: { initialBlocks: ContentBlock[] }) {
  const [blocks, setBlocks] = useState(initialBlocks)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleDelete(id: string) {
    startTransition(async () => {
      await deleteContentBlockAction(id)
      setBlocks((prev) => prev.filter((b) => b.id !== id))
      setConfirmId(null)
    })
  }

  if (blocks.length === 0) {
    return (
      <div className="bg-card rounded-xl shadow-sm border border-border p-10 text-center text-muted-foreground text-sm">
        No content blocks yet. Click &quot;Add Block&quot; to create one.
      </div>
    )
  }

  const grouped = blocks.reduce<Record<string, ContentBlock[]>>((acc, b) => {
    if (!acc[b.lessonSlug]) acc[b.lessonSlug] = []
    acc[b.lessonSlug].push(b)
    return acc
  }, {})

  return (
    <div className="space-y-6">
      {Object.entries(grouped).map(([slug, bls]) => (
        <div key={slug} className="bg-card rounded-xl shadow-sm border border-border overflow-hidden">
          <div className="px-4 py-3 bg-muted border-b border-border">
            <h3 className="font-semibold text-foreground text-sm">{getLessonLabel(slug)}</h3>
          </div>
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide border-b border-border">
                <th className="py-2 px-4">Section</th>
                <th className="py-2 px-4">Title</th>
                <th className="py-2 px-4">Body</th>
                <th className="py-2 px-4">Order</th>
                <th className="py-2 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bls.map((b) => (
                <tr key={b.id} className="border-b border-border text-sm last:border-0">
                  <td className="py-3 px-4 text-muted-foreground text-xs">{getSectionTitle(b.lessonSlug, b.sectionId)}</td>
                  <td className="py-3 px-4 text-foreground">{b.title ?? <span className="text-muted-foreground italic">—</span>}</td>
                  <td className="py-3 px-4 text-muted-foreground max-w-xs truncate">{b.body}</td>
                  <td className="py-3 px-4 text-muted-foreground">{b.order}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/content-blocks/${b.id}/edit`}
                        className="p-1.5 text-muted-foreground hover:text-orange-500 transition-colors"
                      >
                        <Pencil size={14} />
                      </Link>
                      {confirmId === b.id ? (
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-red-500">Sure?</span>
                          <button
                            disabled={isPending}
                            onClick={() => handleDelete(b.id)}
                            className="text-red-500 hover:text-red-600 text-xs font-semibold cursor-pointer"
                          >
                            Yes
                          </button>
                          <button onClick={() => setConfirmId(null)} className="text-muted-foreground text-xs cursor-pointer">No</button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmId(b.id)}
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
