"use client"

import { useState } from "react"
import { Plus, X } from "lucide-react"

export type DragDropContent = {
  template: string
  blanks: { id: string; answer: string }[]
  options: string[]
}

type Props = {
  value: DragDropContent
  onChange: (val: DragDropContent) => void
}

export default function DragDropEditor({ value, onChange }: Props) {
  const [optionInput, setOptionInput] = useState("")

  function detectBlanks() {
    const matches = [...value.template.matchAll(/\{\{(blank-\d+)\}\}/g)]
    const ids = matches.map((m) => m[1])
    const existingMap = Object.fromEntries(value.blanks.map((b) => [b.id, b.answer]))
    const blanks = ids.map((id) => ({ id, answer: existingMap[id] ?? "" }))
    onChange({ ...value, blanks })
  }

  function updateBlankAnswer(id: string, answer: string) {
    onChange({
      ...value,
      blanks: value.blanks.map((b) => (b.id === id ? { ...b, answer } : b)),
    })
  }

  function addOption() {
    const trimmed = optionInput.trim()
    if (!trimmed || value.options.includes(trimmed)) return
    onChange({ ...value, options: [...value.options, trimmed] })
    setOptionInput("")
  }

  function removeOption(opt: string) {
    onChange({ ...value, options: value.options.filter((o) => o !== opt) })
  }

  const renderedPreview = value.template.replace(
    /\{\{blank-\d+\}\}/g,
    (match) => `[${match}]`
  )

  // Warn while editing so a blank-less (auto-completing) exercise is caught before saving.
  const templateIds = [...value.template.matchAll(/\{\{(blank-\d+)\}\}/g)].map((m) => m[1])
  const coveredIds = new Set(value.blanks.map((b) => b.id))
  const hasUndetected = templateIds.some((id) => !coveredIds.has(id))
  const warning =
    templateIds.length === 0
      ? "No {{blank-N}} placeholders in the template — there's nothing to drag into, so this exercise can't be solved."
      : hasUndetected
        ? 'Template changed — click "Detect blanks from template" to sync the answers.'
        : null

  const inputCls = "w-full rounded-lg border border-black/10 bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 dark:border-white/15"

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-foreground mb-1">
          Code Template
          <span className="text-muted-foreground font-normal ml-2 text-xs">use {"{{blank-0}}"}, {"{{blank-1}}"} etc.</span>
        </label>
        <textarea
          rows={6}
          value={value.template}
          onChange={(e) => onChange({ ...value, template: e.target.value })}
          className={`${inputCls} font-mono`}
          placeholder={'function greet({{blank-0}}) {\n  return {{blank-1}} + name;\n}'}
        />
        <button
          type="button"
          onClick={detectBlanks}
          className="mt-1 cursor-pointer text-xs font-medium text-orange-500 transition-colors hover:text-orange-600"
        >
          Detect blanks from template
        </button>
      </div>

      {warning && (
        <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-600 dark:text-amber-400">
          {warning}
        </p>
      )}

      {value.blanks.length > 0 && (
        <div>
          <p className="text-sm font-medium text-foreground mb-2">Correct answers per blank</p>
          <div className="space-y-2">
            {value.blanks.map((b) => (
              <div key={b.id} className="flex items-center gap-3">
                <span className="text-xs font-mono text-muted-foreground w-20">{b.id}</span>
                <input
                  type="text"
                  value={b.answer}
                  onChange={(e) => updateBlankAnswer(b.id, e.target.value)}
                  placeholder="correct answer"
                  className={inputCls}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="text-sm font-medium text-foreground mb-2">Answer options (chips shown to student)</p>
        <div className="flex flex-wrap gap-2 mb-2">
          {value.options.map((opt) => (
            <span
              key={opt}
              className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-black/5 px-3 py-1 font-mono text-sm text-foreground dark:border-white/10 dark:bg-white/10"
            >
              {opt}
              <button type="button" onClick={() => removeOption(opt)} className="cursor-pointer text-muted-foreground transition-colors hover:text-red-500">
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={optionInput}
            onChange={(e) => setOptionInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addOption() } }}
            placeholder="Add an option..."
            className={inputCls}
          />
          <button
            type="button"
            onClick={addOption}
            className="flex cursor-pointer items-center gap-1 rounded-lg border border-black/10 px-3 py-1.5 text-sm text-foreground transition-all duration-200 hover:bg-black/5 active:scale-[0.98] dark:border-white/15 dark:hover:bg-white/5"
          >
            <Plus size={14} /> Add
          </button>
        </div>
      </div>

      {value.template && (
        <div>
          <p className="mb-1 text-sm font-medium text-foreground">Preview</p>
          <pre className="overflow-auto whitespace-pre-wrap rounded-xl border border-white/10 bg-zinc-950 p-4 font-mono text-sm text-zinc-100">
            {renderedPreview}
          </pre>
        </div>
      )}
    </div>
  )
}
