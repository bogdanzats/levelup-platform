"use client"

import { useState } from "react"
import { CheckCircle2, XCircle, Lightbulb, RotateCcw, Gamepad2, ChevronRight } from "lucide-react"
import { useUserStore } from "@/store/useUserStore"
import { completeExerciseAction } from "@/app/actions/user"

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
  const [answers, setAnswers] = useState<boolean[]>([])
  const [showHint, setShowHint] = useState(false)
  const [usedHint, setUsedHint] = useState(false)
  const [phase, setPhase] = useState<"playing" | "result">("playing")
  const [claimed, setClaimed] = useState(false)

  const completedIds = useUserStore((s) => s.completedIds)
  const addCompletedId = useUserStore((s) => s.addCompletedId)
  const addXp = useUserStore((s) => s.addXp)
  const isCompleted = completedIds.includes(exercise.id)

  const questions = exercise.questions
  const current = questions[currentIndex]
  const isAnswered = selected !== null

  function handleSelect(optionIndex: number) {
    if (isAnswered || isCompleted) return
    setSelected(optionIndex)
  }

  function handleNext() {
    const isCorrect = selected === current.correct
    const newAnswers = [...answers, isCorrect]
    if (currentIndex + 1 < questions.length) {
      setAnswers(newAnswers)
      setCurrentIndex(currentIndex + 1)
      setSelected(null)
    } else {
      setAnswers(newAnswers)
      setPhase("result")
    }
  }

  function handleRetry() {
    setCurrentIndex(0)
    setSelected(null)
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
        setClaimed(true)
      }
    } catch (e) {
      console.error(e)
    }
  }

  if (isCompleted || claimed) {
    return (
      <div className="mt-8 rounded-3xl bg-slate-950 p-7 shadow-2xl border border-slate-800">
        <div className="flex items-start gap-3 mb-5 border-b border-slate-800 pb-5">
          <Gamepad2 className="w-6 h-6 text-orange-400 mt-1 shrink-0" />
          <div>
            <h3 className="text-xl font-bold text-white tracking-tight">Quiz</h3>
            <p className="text-slate-300 mt-1 leading-relaxed">{exercise.task}</p>
          </div>
        </div>
        <div className="rounded-2xl bg-green-950 border border-green-800 p-5 text-green-300 flex items-center gap-3 font-bold">
          <CheckCircle2 className="w-6 h-6 shrink-0" />
          Completed!
        </div>
      </div>
    )
  }

  if (phase === "result") {
    const correctCount = answers.filter(Boolean).length
    const total = questions.length
    const base = Math.max(1, Math.floor(exercise.xpReward * (correctCount / total)))
    const reward = usedHint ? Math.max(1, Math.floor(base * 0.6)) : base
    const isPerfect = correctCount === total

    return (
      <div className="mt-8 rounded-3xl bg-slate-950 p-7 shadow-2xl border border-slate-800">
        <div className="flex items-start gap-3 mb-5 border-b border-slate-800 pb-5">
          <Gamepad2 className="w-6 h-6 text-orange-400 mt-1 shrink-0" />
          <div>
            <h3 className="text-xl font-bold text-white tracking-tight">Results</h3>
            <p className="text-slate-300 mt-1 leading-relaxed">{exercise.task}</p>
          </div>
        </div>

        <div className={`rounded-2xl p-6 mb-6 text-center ${isPerfect ? "bg-green-950 border border-green-800" : "bg-slate-900 border border-slate-700"}`}>
          <p className={`text-4xl font-bold mb-1 ${isPerfect ? "text-green-300" : "text-white"}`}>
            {correctCount} / {total}
          </p>
          <p className="text-slate-400 text-sm mb-4">
            {isPerfect ? "Perfect score!" : `${total - correctCount} question${total - correctCount !== 1 ? "s" : ""} incorrect`}
          </p>
          <div className="flex items-center justify-center gap-1.5 mb-4">
            {answers.map((correct, i) => (
              <div key={i} className={`w-7 h-7 rounded-full flex items-center justify-center ${correct ? "bg-green-800 text-green-300" : "bg-red-900 text-red-300"}`}>
                {correct ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              </div>
            ))}
          </div>
          <p className="text-orange-400 font-semibold text-lg">+{reward} XP on claim</p>
          {usedHint && <p className="text-slate-500 text-xs mt-1">Hint penalty applied (−40%)</p>}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => handleClaim(correctCount)}
            className="flex items-center gap-2.5 rounded-2xl bg-orange-500 px-7 py-3 text-sm font-bold text-white hover:bg-orange-600 transition-colors shadow-md cursor-pointer"
          >
            <CheckCircle2 className="w-5 h-5" />
            Claim +{reward} XP
          </button>
          <button
            onClick={handleRetry}
            className="flex items-center gap-2 rounded-2xl bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-300 hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mt-8 rounded-3xl bg-slate-950 p-7 shadow-2xl border border-slate-800">
      <div className="flex items-start gap-3 mb-5 border-b border-slate-800 pb-5">
        <Gamepad2 className="w-6 h-6 text-orange-400 mt-1 shrink-0" />
        <div>
          <h3 className="text-xl font-bold text-white tracking-tight">Quiz</h3>
          <p className="text-slate-300 mt-1 leading-relaxed">{exercise.task}</p>
        </div>
      </div>

      {/* Progress */}
      <div className="flex items-center justify-between mb-5">
        <span className="text-sm text-slate-400">
          Question <span className="text-orange-400 font-bold">{currentIndex + 1}</span> / {questions.length}
        </span>
        <div className="flex gap-1.5">
          {questions.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i < currentIndex ? "w-6 bg-green-500" : i === currentIndex ? "w-6 bg-orange-500" : "w-4 bg-slate-700"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Question card */}
      <div className="rounded-2xl bg-slate-900 border border-slate-700 p-5 mb-5">
        <p className="text-white font-semibold text-base leading-relaxed">{current.question}</p>
        {current.code && (
          <div className="mt-4 rounded-xl border border-slate-700 overflow-hidden">
            <div className="h-7 bg-slate-800 flex items-center px-3 gap-1.5 border-b border-slate-700">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
              <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
            </div>
            <pre className="bg-[#1e1e1e] p-4 text-sm font-mono text-slate-200 overflow-auto whitespace-pre-wrap">{current.code}</pre>
          </div>
        )}
      </div>

      {/* Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
        {current.options.map((option, i) => {
          let cls = "rounded-xl border-2 px-4 py-3 text-sm font-mono text-left transition-colors "
          if (!isAnswered) {
            cls += "border-slate-700 bg-slate-800 text-slate-200 hover:border-orange-500 hover:bg-slate-700 cursor-pointer"
          } else if (i === current.correct) {
            cls += "border-green-500 bg-green-950 text-green-200 cursor-default"
          } else if (i === selected) {
            cls += "border-red-500 bg-red-950 text-red-200 cursor-default"
          } else {
            cls += "border-slate-800 bg-slate-800/40 text-slate-600 cursor-default"
          }
          return (
            <button key={i} className={cls} onClick={() => handleSelect(i)}>
              <span className="text-slate-500 mr-2 font-bold">{String.fromCharCode(65 + i)}.</span>
              {option}
            </button>
          )
        })}
      </div>

      {/* Feedback */}
      {isAnswered && (
        <div className={`mb-5 rounded-2xl p-4 flex items-center gap-3 font-semibold text-sm ${
          selected === current.correct
            ? "bg-green-950 border border-green-800 text-green-300"
            : "bg-red-950 border border-red-800 text-red-300"
        }`}>
          {selected === current.correct ? (
            <><CheckCircle2 className="w-5 h-5 shrink-0" /> Correct!</>
          ) : (
            <><XCircle className="w-5 h-5 shrink-0" /> Incorrect. Correct answer: <span className="text-white font-bold">{current.options[current.correct]}</span></>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-5">
        <button
          onClick={() => { setShowHint(!showHint); setUsedHint(true) }}
          className="flex items-center gap-2 rounded-2xl bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-300 hover:bg-slate-700 transition-colors cursor-pointer"
        >
          <Lightbulb className="w-4 h-4 text-orange-400" />
          {showHint ? "Hide Hint" : "Hint (−40% XP)"}
        </button>

        {isAnswered && (
          <button
            onClick={handleNext}
            className="flex items-center gap-2.5 rounded-2xl bg-orange-500 px-7 py-3 text-sm font-bold text-white hover:bg-orange-600 transition-colors shadow-md cursor-pointer"
          >
            {currentIndex + 1 < questions.length ? "Next Question" : "See Results"}
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {showHint && (
        <div className="mt-5 rounded-2xl border border-slate-700 bg-slate-900 p-5 text-slate-300 text-sm">
          <div className="flex items-center gap-2.5 text-orange-400 font-bold mb-2">
            <Lightbulb className="w-5 h-5" /> Think About This:
          </div>
          {exercise.hintText}
        </div>
      )}
    </div>
  )
}
