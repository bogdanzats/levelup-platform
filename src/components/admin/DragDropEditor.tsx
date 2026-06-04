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

  const inputCls = "w-full border border-border rounded-lg px-3 py-2 text-sm bg-background text-foreground outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200"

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
          className="mt-1 text-xs text-orange-500 hover:text-orange-600 font-medium"
        >
          Detect blanks from template
        </button>
      </div>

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
              className="inline-flex items-center gap-1 bg-muted text-foreground text-sm px-3 py-1 rounded-full border border-border"
            >
              {opt}
              <button type="button" onClick={() => removeOption(opt)} className="text-muted-foreground hover:text-red-500">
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
            className="flex items-center gap-1 bg-muted hover:bg-accent text-foreground text-sm px-3 py-1.5 rounded-lg transition-colors border border-border"
          >
            <Plus size={14} /> Add
          </button>
        </div>
      </div>

      {value.template && (
        <div>
          <p className="text-sm font-medium text-foreground mb-1">Preview</p>
          <pre className="bg-slate-900 text-slate-100 text-sm p-4 rounded-lg overflow-auto whitespace-pre-wrap">
            {renderedPreview}
          </pre>
        </div>
      )}
    </div>
  )
}
