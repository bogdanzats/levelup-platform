"use client"

import { useState } from "react"
import { CheckCircle2, Lightbulb, RotateCcw, BadgeCheck, Blocks } from "lucide-react"
import { useUserStore } from "@/store/useUserStore"
import { completeExerciseAction } from "@/app/actions/user"
import {
  ExerciseFrame,
  TaskHeader,
  CompletedCard,
  RewardBanner,
  ErrorBanner,
  useShake,
} from "@/components/RewardEffects"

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

  const { controls: shakeControls, shake } = useShake()

  const usedOptions = new Set(Object.values(slots).filter(Boolean) as string[])
  const availableOptions = exercise.options.filter((o) => !usedOptions.has(o))

  const parts = parseTemplate(exercise.template)

  // Reward preview, halved (rounded) when a hint is used.
  const potentialReward = usedHint ? Math.max(1, Math.floor(exercise.xpReward * 0.6)) : exercise.xpReward

  function handleDrop(blankId: string) {
    if (!dragging) return
    setSlots((s) => ({ ...s, [blankId]: dragging }))
    setStatus("idle")
    setDragging(null)
  }

  function returnToBank(blankId: string) {
    setSlots((s) => ({ ...s, [blankId]: null }))
    setStatus("idle")
  }

  async function checkAnswer() {
    if (isCompleted) return
    // `every` on an empty array is vacuously true, so a template with no blanks
    // would auto-complete. Require at least one blank before awarding XP.
    const allCorrect =
      exercise.blanks.length > 0 &&
      exercise.blanks.every((b) => slots[b.id] === b.answer)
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
      shake()
    }
  }

  function reset() {
    setSlots(Object.fromEntries(exercise.blanks.map((b) => [b.id, null])))
    setStatus("idle")
  }

  // Persisted completed state from a previous session.
  if (isCompleted && status !== "success") {
    return <CompletedCard icon={BadgeCheck} label="// drag & drop" task={exercise.task} />
  }

  return (
    <ExerciseFrame shakeControls={shakeControls}>
      <TaskHeader icon={Blocks} label="// drag & drop" task={exercise.task} reward={potentialReward} />

      {/* Code template with drop zones */}
      <div className="rounded-2xl border-2 border-white/10 bg-[#1e1e1e] overflow-hidden">
        <div className="h-8 bg-zinc-900 flex items-center px-4 gap-1.5 border-b border-white/10">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <div className="w-3 h-3 rounded-full bg-yellow-400" />
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <span className="text-xs text-zinc-400 ml-2 font-mono">exercise.ts</span>
        </div>
        <pre className="p-5 font-mono text-sm text-zinc-200 whitespace-pre-wrap leading-8 overflow-auto">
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
                    : "border-dashed border-zinc-600 bg-zinc-800/50 text-zinc-500"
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
        <p className="text-xs text-zinc-500 mb-3 font-mono uppercase tracking-wider">Drag an option into a blank</p>
        <div className="flex flex-wrap gap-2 min-h-[40px]">
          {availableOptions.map((opt) => (
            <span
              key={opt}
              draggable
              onDragStart={() => setDragging(opt)}
              onDragEnd={() => setDragging(null)}
              className={`inline-flex items-center px-4 py-1.5 rounded-lg bg-zinc-800 text-zinc-200 text-sm font-mono cursor-grab active:cursor-grabbing border border-zinc-700 hover:border-orange-500 transition-colors select-none ${
                dragging === opt ? "opacity-50" : ""
              }`}
            >
              {opt}
            </span>
          ))}
          {availableOptions.length === 0 && (
            <span className="text-zinc-600 text-sm italic">All options placed</span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
        <div className="flex gap-3">
          <button
            onClick={checkAnswer}
            disabled={isCompleted}
            className="flex items-center gap-2.5 rounded-2xl bg-orange-500 px-7 py-3 text-sm font-bold text-white shadow-md transition hover:bg-orange-600 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50 disabled:opacity-50 cursor-pointer"
          >
            <CheckCircle2 className="w-5 h-5" />
            Check solution
          </button>
          <button
            onClick={() => { setShowHint(!showHint); setUsedHint(true) }}
            className="flex items-center gap-2 rounded-2xl bg-zinc-800 px-5 py-3 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50 cursor-pointer"
          >
            <Lightbulb className="w-4 h-4 text-orange-400" />
            {showHint ? "Hide hint" : "Hint (-40% XP)"}
          </button>
        </div>
        <button
          onClick={reset}
          className="flex items-center gap-2 rounded-2xl bg-zinc-800 px-5 py-3 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Reset
        </button>
      </div>

      {showHint && (
        <div className="mt-5 rounded-2xl border border-white/10 bg-zinc-900 p-5 text-zinc-300 text-sm">
          <div className="flex items-center gap-2.5 text-orange-400 font-bold mb-2 font-mono text-xs uppercase tracking-wider">
            <Lightbulb className="w-4 h-4" /> Think about this
          </div>
          {exercise.hintText}
        </div>
      )}

      {status === "success" && (
        <RewardBanner
          xp={usedHint ? Math.max(1, Math.floor(exercise.xpReward * 0.6)) : exercise.xpReward}
          title="Every blank placed."
          note="Exercise complete — XP added to your run."
        />
      )}
      {status === "error" && (
        <ErrorBanner message="Some blanks are off. Adjust them and check again." />
      )}
    </ExerciseFrame>
  )
}
