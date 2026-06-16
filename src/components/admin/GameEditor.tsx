"use client"

import { Plus, Trash2 } from "lucide-react"

export type GameQuestion = {
  question: string
  code: string
  options: [string, string, string, string]
  correct: number
}

export type GameContent = {
  questions: GameQuestion[]
}

type Props = {
  value: GameContent
  onChange: (val: GameContent) => void
}

const EMPTY_QUESTION: GameQuestion = {
  question: "",
  code: "",
  options: ["", "", "", ""],
  correct: 0,
}

const inputCls = "w-full rounded-lg border border-black/10 bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 dark:border-white/15"
const labelCls = "mb-1 block text-xs font-medium text-muted-foreground"

export default function GameEditor({ value, onChange }: Props) {
  const questions = value.questions ?? []

  function updateQuestion(i: number, patch: Partial<GameQuestion>) {
    onChange({ questions: questions.map((q, idx) => (idx === i ? { ...q, ...patch } : q)) })
  }

  function updateOption(qi: number, oi: number, val: string) {
    const opts = [...questions[qi].options] as [string, string, string, string]
    opts[oi] = val
    updateQuestion(qi, { options: opts })
  }

  function addQuestion() {
    onChange({ questions: [...questions, { ...EMPTY_QUESTION, options: ["", "", "", ""] }] })
  }

  function removeQuestion(i: number) {
    onChange({ questions: questions.filter((_, idx) => idx !== i) })
  }

  return (
    <div className="space-y-5">
      {questions.length === 0 && (
        <p className="text-sm text-muted-foreground italic">No questions yet. Add one below.</p>
      )}

      {questions.map((q, qi) => (
        <div key={qi} className="space-y-4 rounded-xl border border-black/10 bg-black/2 p-4 dark:border-white/10 dark:bg-white/2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-sm font-semibold text-foreground">Question {qi + 1}</span>
            <button
              type="button"
              onClick={() => removeQuestion(qi)}
              className="flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-all duration-200 hover:bg-black/5 hover:text-red-500 active:scale-95 dark:hover:bg-white/10"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          <div>
            <label className={labelCls}>Question text</label>
            <textarea
              rows={2}
              value={q.question}
              onChange={(e) => updateQuestion(qi, { question: e.target.value })}
              className={inputCls}
              placeholder="What does this code output?"
            />
          </div>

          <div>
            <label className={labelCls}>Code snippet (optional)</label>
            <textarea
              rows={3}
              value={q.code}
              onChange={(e) => updateQuestion(qi, { code: e.target.value })}
              className={`${inputCls} font-mono`}
              placeholder={"console.log(typeof null)"}
            />
          </div>

          <div>
            <p className={labelCls}>Options — select the radio button next to the correct answer</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
              {(["A", "B", "C", "D"] as const).map((letter, oi) => (
                <div key={oi} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={`correct-${qi}`}
                    checked={q.correct === oi}
                    onChange={() => updateQuestion(qi, { correct: oi })}
                    className="shrink-0 accent-orange-500 w-4 h-4"
                  />
                  <div className="flex-1 relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground pointer-events-none">
                      {letter}.
                    </span>
                    <input
                      type="text"
                      value={q.options[oi]}
                      onChange={(e) => updateOption(qi, oi, e.target.value)}
                      className={`${inputCls} pl-8 ${q.correct === oi ? "border-orange-500 bg-orange-50 dark:bg-orange-950/20" : ""}`}
                      placeholder={`Option ${letter}`}
                    />
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Correct: <span className="font-semibold text-orange-500">{String.fromCharCode(65 + q.correct)}. {q.options[q.correct] || "—"}</span>
            </p>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addQuestion}
        className="flex items-center gap-2 text-sm text-orange-500 hover:text-orange-600 font-medium transition-colors cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        Add Question
      </button>
    </div>
  )
}
