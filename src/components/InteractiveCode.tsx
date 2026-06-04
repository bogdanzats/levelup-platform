"use client"

import { useState } from "react"
import { useUserStore } from "@/store/useUserStore"
import dynamic from 'next/dynamic'
import { Lightbulb, CheckCircle2, AlertTriangle, Eye } from 'lucide-react'
import { completeExerciseAction } from "@/app/actions/user"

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

  

  const checkAnswer = async () => {
    if (isCompleted) return;

    const normalize = (str: string) => str.replace(/\s+/g, ' ').trim();

    if (normalize(code) === normalize(exercise.correctCode)) {
      try {
        const reward = usedSolution ? 5 : (usedHint ? 30 : 50)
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
    }
  };

  const revealSolution = () => {
    setCode(exercise.correctCode)
    setUsedSolution(true)
    setShowSolution(false)
    setStatus("idle")
  }

  return (
    <div className="mt-8 rounded-3xl bg-slate-950 p-7 shadow-2xl border border-slate-800">
      <div className="flex items-start gap-3 mb-5 border-b border-slate-800 pb-5">
        <Lightbulb className="w-6 h-6 text-orange-400 mt-1 shrink-0" />
        <div>
            <h3 className="text-xl font-bold text-white tracking-tight">Task</h3>
            <p className="text-slate-300 mt-1 leading-relaxed">{exercise.task}</p>
        </div>
      </div>
      
      <div className="relative rounded-2xl border-2 border-slate-700 bg-[#1e1e1e] overflow-hidden focus-within:border-orange-500 transition-colors">
        <div className="absolute top-0 left-0 right-0 h-8 bg-slate-800 flex items-center px-4 gap-1.5 border-b border-slate-700 z-5">
            <div className="w-3 h-3 rounded-full bg-red-500"/>
            <div className="w-3 h-3 rounded-full bg-yellow-400"/>
            <div className="w-3 h-3 rounded-full bg-green-500"/>
            <span className="text-xs text-slate-400 ml-2 font-mono">index.html</span>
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

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-6">
        <div className="flex gap-3">
            <button
                onClick={checkAnswer}
                className="flex items-center gap-2.5 rounded-2xl bg-orange-500 px-7 py-3 text-sm font-bold text-white hover:bg-orange-600 transition-colors shadow-md cursor-pointer"
            >
                <CheckCircle2 className="w-5 h-5" />
                Check Solution
            </button>
            
            <button
                onClick={() => { setShowHint(!showHint); setUsedHint(true); setShowSolution(false); }}
                className="flex items-center gap-2 rounded-2xl bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-300 hover:bg-slate-700 transition-colors cursor-pointer"
            >
                <Lightbulb className="w-4 h-4 text-orange-400" />
                {showHint ? "Hide Hint" : "Hint (-20 XP)"}
            </button>
        </div>

        <button
            onClick={() => { setShowSolution(true); setShowHint(false); }}
            className="flex items-center gap-2 rounded-2xl bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-300 hover:bg-slate-700 transition-colors cursor-pointer"
        >
            <Eye className="w-4 h-4 text-slate-400" />
            Show Solution (-45 XP)
        </button>
      </div>

      {showHint && (
        <div className="mt-5 rounded-2xl border border-slate-700 bg-slate-900 p-5 leading-relaxed text-slate-300 text-sm">
            <div className="flex items-center gap-2.5 text-orange-400 font-bold mb-2">
                <Lightbulb className="w-5 h-5"/>
                Think About This:
            </div>
            {exercise.hintText}
        </div>
      )}

      {showSolution && (
        <div className="mt-5 rounded-2xl border-2 border-red-900 bg-red-950 p-6">
            <div className="flex items-center gap-3 text-red-300 font-bold mb-3">
                <AlertTriangle className="w-6 h-6"/>
                <h4 className="text-lg">Are you sure?</h4>
            </div>
            <p className="text-red-200 text-sm leading-relaxed mb-4">
                This will overwrite your code and give you only 5 XP.
            </p>
            <div className="flex gap-3">
                <button onClick={revealSolution} className="rounded-xl bg-red-600 px-5 py-2 text-sm font-bold text-white hover:bg-red-700 cursor-pointer">Yes, Show Answer</button>
                <button onClick={() => setShowSolution(false)} className="rounded-xl bg-slate-700 px-5 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-600 cursor-pointer">Cancel</button>
            </div>
        </div>
      )}

      {status === "success" && (
        <div className="mt-5 rounded-2xl bg-green-950 border border-green-800 p-5 text-green-300 flex items-center gap-3 font-bold">
            <CheckCircle2 className="w-6 h-6" />
            Perfect! You've earned +{usedSolution ? 5 : (usedHint ? 30 : 50)} XP!
        </div>
      )}
      {status === "error" && (
        <div className="mt-5 rounded-2xl bg-red-950 border border-red-800 p-5 text-red-300 flex items-center gap-3 font-bold">
            <AlertTriangle className="w-6 h-6" />
            Check closing tags or structure!
        </div>
      )}
    </div>
  )
}