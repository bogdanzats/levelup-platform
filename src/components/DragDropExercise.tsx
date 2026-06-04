"use client"

import { useState } from "react"
import { CheckCircle2, Lightbulb, AlertTriangle, RotateCcw } from "lucide-react"
import { useUserStore } from "@/store/useUserStore"
import { completeExerciseAction } from "@/app/actions/user"

type Blank = { id: string; answer: string }

type Props = {
  exercise: {
    id: string
    task: string
    hintText: string
    xpReward: number
    template: string
    blanks: Blank[]
    options: string[]
  }
}

type Slots = Record<string, string | null>

function parseTemplate(template: string): Array<{ type: "text"; value: string } | { type: "blank"; id: string }> {
  const parts: Array<{ type: "text"; value: string } | { type: "blank"; id: string }> = []
  const regex = /\{\{(blank-\d+)\}\}/g
  let last = 0
  let m: RegExpExecArray | null

  while ((m = regex.exec(template)) !== null) {
    if (m.index > last) parts.push({ type: "text", value: template.slice(last, m.index) })
    parts.push({ type: "blank", id: m[1] })
    last = m.index + m[0].length
  }
  if (last < template.length) parts.push({ type: "text", value: template.slice(last) })
  return parts
}

export default function DragDropExercise({ exercise }: Props) {
  const [slots, setSlots] = useState<Slots>(
    Object.fromEntries(exercise.blanks.map((b) => [b.id, null]))
  )
  const [dragging, setDragging] = useState<string | null>(null)
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle")
  const [showHint, setShowHint] = useState(false)
  const [usedHint, setUsedHint] = useState(false)

  const completedIds = useUserStore((s) => s.completedIds)
  const addCompletedId = useUserStore((s) => s.addCompletedId)
  const addXp = useUserStore((s) => s.addXp)
  const isCompleted = completedIds.includes(exercise.id)

  const usedOptions = new Set(Object.values(slots).filter(Boolean) as string[])
  const availableOptions = exercise.options.filter((o) => !usedOptions.has(o))

  const parts = parseTemplate(exercise.template)

  function handleDrop(blankId: string) {
    if (!dragging) return
    const prev = slots[blankId]
    setSlots((s) => ({ ...s, [blankId]: dragging }))
    setStatus("idle")
    setDragging(null)
    if (prev) {
      // returned to bank automatically since usedOptions recalculates
    }
  }

  function returnToBank(blankId: string) {
    setSlots((s) => ({ ...s, [blankId]: null }))
    setStatus("idle")
  }

  async function checkAnswer() {
    if (isCompleted) return
    const allCorrect = exercise.blanks.every((b) => slots[b.id] === b.answer)
    if (allCorrect) {
      const reward = usedHint ? Math.max(1, Math.floor(exercise.xpReward * 0.6)) : exercise.xpReward
      try {
        const result = await completeExerciseAction(exercise.id, reward)
        if (result.success) {
          addXp(reward)
          addCompletedId(exercise.id)
          setStatus("success")
        }
      } catch (e) {
        console.error(e)
      }
    } else {
      setStatus("error")
    }
  }

  function reset() {
    setSlots(Object.fromEntries(exercise.blanks.map((b) => [b.id, null])))
    setStatus("idle")
  }

  return (
    <div className="mt-8 rounded-3xl bg-slate-950 p-7 shadow-2xl border border-slate-800">
      {/* Task */}
      <div className="flex items-start gap-3 mb-5 border-b border-slate-800 pb-5">
        <Lightbulb className="w-6 h-6 text-orange-400 mt-1 shrink-0" />
        <div>
          <h3 className="text-xl font-bold text-white tracking-tight">Task</h3>
          <p className="text-slate-300 mt-1 leading-relaxed">{exercise.task}</p>
        </div>
      </div>

      {/* Code template with drop zones */}
      <div className="rounded-2xl border-2 border-slate-700 bg-[#1e1e1e] overflow-hidden">
        <div className="h-8 bg-slate-800 flex items-center px-4 gap-1.5 border-b border-slate-700">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <div className="w-3 h-3 rounded-full bg-yellow-400" />
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <span className="text-xs text-slate-400 ml-2 font-mono">exercise.ts</span>
        </div>
        <pre className="p-5 font-mono text-sm text-slate-200 whitespace-pre-wrap leading-8 overflow-auto">
          {parts.map((part, i) => {
            if (part.type === "text") return <span key={i}>{part.value}</span>
            const filled = slots[part.id]
            return (
              <span
                key={i}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(part.id)}
                onClick={() => filled && returnToBank(part.id)}
                className={`inline-flex items-center min-w-[80px] px-3 py-0.5 rounded-lg border-2 cursor-pointer transition-colors ${
                  filled
                    ? "border-orange-500 bg-orange-500/20 text-orange-300"
                    : "border-dashed border-slate-600 bg-slate-800/50 text-slate-500"
                }`}
              >
                {filled ?? "　　　"}
              </span>
            )
          })}
        </pre>
      </div>

      {/* Option chips */}
      <div className="mt-5">
        <p className="text-xs text-slate-500 mb-3 uppercase tracking-wider">Drag an option into a blank</p>
        <div className="flex flex-wrap gap-2 min-h-[40px]">
          {availableOptions.map((opt) => (
            <span
              key={opt}
              draggable
              onDragStart={() => setDragging(opt)}
              onDragEnd={() => setDragging(null)}
              className={`inline-flex items-center px-4 py-1.5 rounded-lg bg-slate-700 text-slate-200 text-sm font-mono cursor-grab active:cursor-grabbing border border-slate-600 hover:border-orange-500 transition-colors select-none ${
                dragging === opt ? "opacity-50" : ""
              }`}
            >
              {opt}
            </span>
          ))}
          {availableOptions.length === 0 && (
            <span className="text-slate-600 text-sm italic">All options placed</span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-6">
        <div className="flex gap-3">
          <button
            onClick={checkAnswer}
            disabled={isCompleted}
            className="flex items-center gap-2.5 rounded-2xl bg-orange-500 px-7 py-3 text-sm font-bold text-white hover:bg-orange-600 transition-colors shadow-md disabled:opacity-50 cursor-pointer"
          >
            <CheckCircle2 className="w-5 h-5" />
            Check Solution
          </button>
          <button
            onClick={() => { setShowHint(!showHint); setUsedHint(true) }}
            className="flex items-center gap-2 rounded-2xl bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-300 hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <Lightbulb className="w-4 h-4 text-orange-400" />
            {showHint ? "Hide Hint" : "Hint (-40% XP)"}
          </button>
        </div>
        <button
          onClick={reset}
          className="flex items-center gap-2 rounded-2xl bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-300 hover:bg-slate-700 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Reset
        </button>
      </div>

      {showHint && (
        <div className="mt-5 rounded-2xl border border-slate-700 bg-slate-900 p-5 text-slate-300 text-sm">
          <div className="flex items-center gap-2.5 text-orange-400 font-bold mb-2">
            <Lightbulb className="w-5 h-5" /> Think About This:
          </div>
          {exercise.hintText}
        </div>
      )}

      {status === "success" && (
        <div className="mt-5 rounded-2xl bg-green-950 border border-green-800 p-5 text-green-300 flex items-center gap-3 font-bold">
          <CheckCircle2 className="w-6 h-6" />
          Perfect! You earned +{usedHint ? Math.max(1, Math.floor(exercise.xpReward * 0.6)) : exercise.xpReward} XP!
        </div>
      )}
      {status === "error" && (
        <div className="mt-5 rounded-2xl bg-red-950 border border-red-800 p-5 text-red-300 flex items-center gap-3 font-bold">
          <AlertTriangle className="w-6 h-6" />
          Some blanks are incorrect. Try again!
        </div>
      )}
    </div>
  )
}
