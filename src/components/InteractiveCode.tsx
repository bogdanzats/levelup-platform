"use client"

import { useState } from "react"
import { useUserStore } from "@/store/useUserStore"
import dynamic from 'next/dynamic'
import { Lightbulb, CheckCircle2, AlertTriangle, Eye, BadgeCheck } from 'lucide-react'
import { completeExerciseAction } from "@/app/actions/user"
import {
  ExerciseFrame,
  TaskHeader,
  CompletedCard,
  RewardBanner,
  ErrorBanner,
  useShake,
} from "@/components/RewardEffects"

const CodeEditor = dynamic(
  () => import('@uiw/react-textarea-code-editor').then((mod) => mod.default),
  { ssr: false }
)

interface Exercise {
  id: string
  task: string
  initialCode: string
  correctCode: string
  hintText: string
  xpReward: number
}

export default function InteractiveCode({ exercise }: { exercise: Exercise }) {
  const [code, setCode] = useState(exercise.initialCode)
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle")

  const [showHint, setShowHint] = useState(false)
  const [showSolution, setShowSolution] = useState(false)
  const [usedHint, setUsedHint] = useState(false)
  const [usedSolution, setUsedSolution] = useState(false)

  const completedIds = useUserStore((state) => state.completedIds)
  const addCompletedId = useUserStore((state) => state.addCompletedId)
  const isCompleted = completedIds.includes(exercise.id)
  const addXp = useUserStore((state) => state.addXp)

  const { controls: shakeControls, shake } = useShake()

  // Reward shrinks as the player leans on hints / the solution.
  // Full reward (clean solve) → −40% with a hint → a small floor when the solution is revealed.
  const solutionReward = Math.max(1, Math.floor(exercise.xpReward * 0.1))
  const hintReward = Math.max(1, Math.floor(exercise.xpReward * 0.6))
  const reward = usedSolution ? solutionReward : usedHint ? hintReward : exercise.xpReward

  const checkAnswer = async () => {
    if (isCompleted) return;

    const normalize = (str: string) => str.replace(/\s+/g, ' ').trim();

    if (normalize(code) === normalize(exercise.correctCode)) {
      try {
        const result = await completeExerciseAction(exercise.id, reward)

        if (result.success) {
          addXp(reward)
          addCompletedId(exercise.id)
          setStatus("success")
        } else {
          console.warn("Server error:", result.message)
        }
      } catch (err) {
        console.error("Action error:", err)
      }
    } else {
      setStatus("error")
      shake()
    }
  };

  const revealSolution = () => {
    setCode(exercise.correctCode)
    setUsedSolution(true)
    setShowSolution(false)
    setStatus("idle")
  }

  // Persisted completed state from a previous session.
  if (isCompleted && status !== "success") {
    return <CompletedCard icon={BadgeCheck} label="// bug fix" task={exercise.task} />
  }

  return (
    <ExerciseFrame shakeControls={shakeControls}>
      <TaskHeader icon={Lightbulb} label="// bug fix" task={exercise.task} reward={reward} />

      <div className="relative rounded-2xl border-2 border-white/10 bg-[#1e1e1e] overflow-hidden focus-within:border-orange-500 transition-colors">
        <div className="absolute top-0 left-0 right-0 h-8 bg-zinc-900 flex items-center px-4 gap-1.5 border-b border-white/10 z-5">
            <div className="w-3 h-3 rounded-full bg-red-500"/>
            <div className="w-3 h-3 rounded-full bg-yellow-400"/>
            <div className="w-3 h-3 rounded-full bg-green-500"/>
            <span className="text-xs text-zinc-400 ml-2 font-mono">index.html</span>
        </div>
        <div className="pt-8">
            <CodeEditor
                value={code}
                language="html"
                onChange={(evn) => setCode(evn.target.value)}
                padding={20}
                style={{
                    fontSize: 14,
                    backgroundColor: "#1e1e1e",
                    fontFamily: 'monospace',
                    minHeight: '160px',
                    color: '#d4d4d4'
                }}
            />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
        <div className="flex gap-3">
            <button
                onClick={checkAnswer}
                className="flex items-center gap-2.5 rounded-2xl bg-orange-500 px-7 py-3 text-sm font-bold text-white shadow-md transition hover:bg-orange-600 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50 cursor-pointer"
            >
                <CheckCircle2 className="w-5 h-5" />
                Check solution
            </button>

            <button
                onClick={() => { setShowHint(!showHint); setUsedHint(true); setShowSolution(false); }}
                className="flex items-center gap-2 rounded-2xl bg-zinc-800 px-5 py-3 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50 cursor-pointer"
            >
                <Lightbulb className="w-4 h-4 text-orange-400" />
                {showHint ? "Hide hint" : "Hint (-40% XP)"}
            </button>
        </div>

        <button
            onClick={() => { setShowSolution(true); setShowHint(false); }}
            className="flex items-center gap-2 rounded-2xl bg-zinc-800 px-5 py-3 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50 cursor-pointer"
        >
            <Eye className="w-4 h-4 text-zinc-400" />
            Show solution
        </button>
      </div>

      {showHint && (
        <div className="mt-5 rounded-2xl border border-white/10 bg-zinc-900 p-5 leading-relaxed text-zinc-300 text-sm">
            <div className="flex items-center gap-2.5 text-orange-400 font-bold mb-2 font-mono text-xs uppercase tracking-wider">
                <Lightbulb className="w-4 h-4"/>
                Think about this
            </div>
            {exercise.hintText}
        </div>
      )}

      {showSolution && (
        <div className="mt-5 rounded-2xl border border-red-500/30 bg-red-500/10 p-6">
            <div className="flex items-center gap-3 text-red-300 font-bold mb-3">
                <AlertTriangle className="w-6 h-6"/>
                <h4 className="text-lg">Are you sure?</h4>
            </div>
            <p className="text-red-200/80 text-sm leading-relaxed mb-4">
                This will overwrite your code and give you only {solutionReward} XP.
            </p>
            <div className="flex gap-3">
                <button onClick={revealSolution} className="rounded-xl bg-red-600 px-5 py-2 text-sm font-bold text-white transition hover:bg-red-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/50 cursor-pointer">Yes, show answer</button>
                <button onClick={() => setShowSolution(false)} className="rounded-xl bg-zinc-700 px-5 py-2 text-sm font-semibold text-zinc-200 transition hover:bg-zinc-600 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50 cursor-pointer">Cancel</button>
            </div>
        </div>
      )}

      {status === "success" && (
        <RewardBanner
          xp={reward}
          title="Nice fix."
          note="Exercise complete — XP added to your run."
        />
      )}
      {status === "error" && (
        <ErrorBanner message="Not quite — check your closing tags or structure." />
      )}
    </ExerciseFrame>
  )
}
