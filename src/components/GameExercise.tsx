"use client"

import { useState } from "react"
import { CheckCircle2, XCircle, Lightbulb, RotateCcw, Gamepad2, ChevronRight, BadgeCheck } from "lucide-react"
import { useUserStore } from "@/store/useUserStore"
import { completeExerciseAction } from "@/app/actions/user"
import {
  ExerciseFrame,
  TaskHeader,
  CompletedCard,
  RewardBanner,
  useShake,
} from "@/components/RewardEffects"

type Question = {
  question: string
  code?: string
  options: [string, string, string, string]
  correct: number
}

type Props = {
  exercise: {
    id: string
    task: string
    hintText: string
    xpReward: number
    questions: Question[]
  }
}

export default function GameExercise({ exercise }: Props) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [answers, setAnswers] = useState<boolean[]>([])
  const [showHint, setShowHint] = useState(false)
  const [usedHint, setUsedHint] = useState(false)
  const [phase, setPhase] = useState<"playing" | "result">("playing")
  const [claimed, setClaimed] = useState(false)
  const [claimedXp, setClaimedXp] = useState(0)

  const completedIds = useUserStore((s) => s.completedIds)
  const addCompletedId = useUserStore((s) => s.addCompletedId)
  const addXp = useUserStore((s) => s.addXp)
  const isCompleted = completedIds.includes(exercise.id)

  const { controls: shakeControls, shake } = useShake()

  const questions = exercise.questions
  const current = questions[currentIndex]
  const hasSelection = selected !== null

  function handleSelect(optionIndex: number) {
    // Selection only — correctness stays hidden until the player confirms.
    if (revealed || isCompleted) return
    setSelected(optionIndex)
  }

  function handleConfirm() {
    if (selected === null || revealed) return
    setRevealed(true)
    if (selected !== current.correct) shake()
  }

  function handleNext() {
    const isCorrect = selected === current.correct
    const newAnswers = [...answers, isCorrect]
    setSelected(null)
    setRevealed(false)
    if (currentIndex + 1 < questions.length) {
      setAnswers(newAnswers)
      setCurrentIndex(currentIndex + 1)
    } else {
      setAnswers(newAnswers)
      setPhase("result")
    }
  }

  function handleRetry() {
    setCurrentIndex(0)
    setSelected(null)
    setRevealed(false)
    setAnswers([])
    setPhase("playing")
  }

  async function handleClaim(correctCount: number) {
    if (isCompleted || claimed) return
    const base = Math.max(1, Math.floor(exercise.xpReward * (correctCount / questions.length)))
    const reward = usedHint ? Math.max(1, Math.floor(base * 0.6)) : base
    try {
      const result = await completeExerciseAction(exercise.id, reward)
      if (result.success) {
        addXp(reward)
        addCompletedId(exercise.id)
        setClaimedXp(reward)
        setClaimed(true)
      }
    } catch (e) {
      console.error(e)
    }
  }

  // Fresh claim — celebratory payoff with spark burst + XP count-up.
  if (claimed) {
    return (
      <ExerciseFrame>
        <TaskHeader icon={Gamepad2} label="// quiz" task={exercise.task} />
        <RewardBanner xp={claimedXp} title="XP claimed." note="Quiz complete — great run." />
      </ExerciseFrame>
    )
  }

  // Persisted completed state from a previous session.
  if (isCompleted) {
    return <CompletedCard icon={BadgeCheck} label="// quiz" task={exercise.task} />
  }

  if (phase === "result") {
    const correctCount = answers.filter(Boolean).length
    const total = questions.length
    const base = Math.max(1, Math.floor(exercise.xpReward * (correctCount / total)))
    const reward = usedHint ? Math.max(1, Math.floor(base * 0.6)) : base
    const isPerfect = correctCount === total

    return (
      <ExerciseFrame>
        <TaskHeader icon={Gamepad2} label="// results" task={exercise.task} />

        <div className={`rounded-2xl p-6 mb-6 text-center ${isPerfect ? "bg-emerald-500/10 border border-emerald-500/30" : "bg-zinc-900 border border-white/10"}`}>
          <p className={`text-4xl font-bold tabular-nums mb-1 ${isPerfect ? "text-emerald-300" : "text-white"}`}>
            {correctCount} / {total}
          </p>
          <p className="text-zinc-400 text-sm mb-4">
            {isPerfect ? "Perfect score" : `${total - correctCount} question${total - correctCount !== 1 ? "s" : ""} incorrect`}
          </p>
          <div className="flex items-center justify-center gap-1.5 mb-4">
            {answers.map((correct, i) => (
              <div key={i} className={`w-7 h-7 rounded-full flex items-center justify-center ${correct ? "bg-emerald-500/20 text-emerald-300" : "bg-red-500/20 text-red-300"}`}>
                {correct ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              </div>
            ))}
          </div>
          <p className="text-orange-400 font-semibold font-mono text-lg tabular-nums">+{reward} XP on claim</p>
          {usedHint && <p className="text-zinc-500 text-xs mt-1">Hint penalty applied (−40%)</p>}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => handleClaim(correctCount)}
            className="flex items-center gap-2.5 rounded-2xl bg-orange-500 px-7 py-3 text-sm font-bold text-white shadow-md transition hover:bg-orange-600 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50 cursor-pointer"
          >
            <CheckCircle2 className="w-5 h-5" />
            Claim +{reward} XP
          </button>
          <button
            onClick={handleRetry}
            className="flex items-center gap-2 rounded-2xl bg-zinc-800 px-5 py-3 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Try again
          </button>
        </div>
      </ExerciseFrame>
    )
  }

  return (
    <ExerciseFrame shakeControls={shakeControls}>
      <TaskHeader icon={Gamepad2} label="// quiz" task={exercise.task} />

      {/* Progress */}
      <div className="flex items-center justify-between mb-5">
        <span className="text-sm text-zinc-400 font-mono">
          Question <span className="text-orange-400 font-bold tabular-nums">{currentIndex + 1}</span> / <span className="tabular-nums">{questions.length}</span>
        </span>
        <div className="flex gap-1.5">
          {questions.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i < currentIndex ? "w-6 bg-emerald-500" : i === currentIndex ? "w-6 bg-orange-500" : "w-4 bg-zinc-700"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Question card */}
      <div className="rounded-2xl bg-zinc-900 border border-white/10 p-5 mb-5">
        <p className="text-white font-semibold text-base leading-relaxed">{current.question}</p>
        {current.code && (
          <div className="mt-4 rounded-xl border border-white/10 overflow-hidden">
            <div className="h-7 bg-zinc-800 flex items-center px-3 gap-1.5 border-b border-white/10">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
              <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
            </div>
            <pre className="bg-[#1e1e1e] p-4 text-sm font-mono text-zinc-200 overflow-auto whitespace-pre-wrap">{current.code}</pre>
          </div>
        )}
      </div>

      {/* Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
        {current.options.map((option, i) => {
          let cls = "rounded-xl border-2 px-4 py-3 text-sm font-mono text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50 "
          if (!revealed) {
            // Pre-confirm: just show which option is picked, no correctness yet.
            cls += i === selected
              ? "border-orange-500 bg-orange-500/15 text-orange-100 active:scale-[0.99] cursor-pointer"
              : "border-white/10 bg-zinc-800 text-zinc-200 hover:border-orange-500/60 hover:bg-zinc-700 active:scale-[0.99] cursor-pointer"
          } else if (i === current.correct) {
            cls += "border-emerald-500 bg-emerald-500/10 text-emerald-200 cursor-pointer"
          } else if (i === selected) {
            cls += "border-red-500 bg-red-500/10 text-red-200 cursor-pointer"
          } else {
            cls += "border-white/5 bg-zinc-800/40 text-zinc-600 cursor-pointer"
          }
          return (
            <button key={i} className={cls} onClick={() => handleSelect(i)}>
              <span className="text-zinc-500 mr-2 font-bold">{String.fromCharCode(65 + i)}.</span>
              {option}
            </button>
          )
        })}
      </div>

      {/* Feedback */}
      {revealed && (
        <div
          role="status"
          aria-live="polite"
          className={`mb-5 rounded-2xl p-4 flex items-center gap-3 font-semibold text-sm ${
            selected === current.correct
              ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-300"
              : "bg-red-500/10 border border-red-500/30 text-red-300"
          }`}
        >
          {selected === current.correct ? (
            <><CheckCircle2 className="w-5 h-5 shrink-0" /> Correct.</>
          ) : (
            <><XCircle className="w-5 h-5 shrink-0" /> Not quite. Correct answer: <span className="text-white font-bold">{current.options[current.correct]}</span></>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
        <button
          onClick={() => { setShowHint(!showHint); setUsedHint(true) }}
          className="flex items-center gap-2 rounded-2xl bg-zinc-800 px-5 py-3 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50 cursor-pointer"
        >
          <Lightbulb className="w-4 h-4 text-orange-400" />
          {showHint ? "Hide hint" : "Hint (−40% XP)"}
        </button>

        {!revealed ? (
          <button
            onClick={handleConfirm}
            disabled={!hasSelection}
            className="flex items-center gap-2.5 rounded-2xl bg-orange-500 px-7 py-3 text-sm font-bold text-white shadow-md transition hover:bg-orange-600 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50 disabled:opacity-40 disabled:hover:bg-orange-500 disabled:active:scale-100 cursor-pointer"
          >
            <CheckCircle2 className="w-5 h-5" />
            Confirm
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="flex items-center gap-2.5 rounded-2xl bg-orange-500 px-7 py-3 text-sm font-bold text-white shadow-md transition hover:bg-orange-600 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50 cursor-pointer"
          >
            {currentIndex + 1 < questions.length ? "Next question" : "See results"}
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {showHint && (
        <div className="mt-5 rounded-2xl border border-white/10 bg-zinc-900 p-5 text-zinc-300 text-sm">
          <div className="flex items-center gap-2.5 text-orange-400 font-bold mb-2 font-mono text-xs uppercase tracking-wider">
            <Lightbulb className="w-4 h-4" /> Think about this
          </div>
          {exercise.hintText}
        </div>
      )}
    </ExerciseFrame>
  )
}
