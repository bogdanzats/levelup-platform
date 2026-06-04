"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { registerAction, loginAction } from "@/app/actions/auth"
import { getUserAction } from "@/app/actions/user"
import { useUserStore } from "@/store/useUserStore"

interface RegistrationModalProps {
  onClose: () => void
}

export default function RegistrationModal({ onClose }: RegistrationModalProps) {
  const [mode, setMode] = useState<"login" | "register">("login")
  const [email, setEmail] = useState("")
  const [name, setName] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const setUser = useUserStore((state) => state.setUser)
  const isRegister = mode === "register"

  function switchMode(next: "login" | "register") {
    setMode(next)
    setError("")
  }

  async function handleSubmit() {
    setError("")
    setLoading(true)
    try {
      const result = isRegister
        ? await registerAction({ email, name, password, confirmPassword })
        : await loginAction({ email, password })

      if (!result.success) {
        setError(result.message ?? "Something went wrong")
      } else {
        const user = await getUserAction()
        if (user) {
          setUser({ id: user.id, xp: user.xp, name: user.name, email: user.email, isPremium: user.isPremium, role: user.role as "USER" | "ADMIN", completedIds: user.completedExercise.map((e) => e.exerciseId) })
        }
        toast.success(isRegister ? "Account created! Welcome 🎉" : "Welcome back!")
        onClose()
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-10"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
    >
      <motion.div
        className="relative bg-orange-50 rounded-lg p-6 w-full max-w-md shadow-2xl"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: [-6, 2, 0], scale: [0.98, 1] }}
        exit={{ opacity: 0, y: 24, scale: 0.98 }}
        transition={{ duration: 0.32, ease: "easeOut" }}
      >
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-2xl text-black font-bold">
            {isRegister ? "Register" : "Login"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-background text-foreground shadow-md cursor-pointer font-bold w-8 h-8 flex items-center justify-center hover:bg-muted transition-colors duration-300 text-lg leading-none"
          >
            ×
          </button>
        </div>
        <p className="mb-6 text-muted-foreground text-sm">
          {isRegister
            ? "Enter your details to create a new account."
            : "Enter your email and password to log in to your account."
          }
        </p>

        <div className="space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            E-mail
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
              placeholder="you@example.com"
            />
          </label>

          {isRegister && (
            <label className="block text-sm font-medium text-slate-700">
              Username
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
                placeholder="Your username"
              />
            </label>
          )}

          <label className="block text-sm font-medium text-slate-700">
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
              placeholder="Enter your password"
            />
          </label>

          {isRegister && (
            <label className="block text-sm font-medium text-slate-700">
              Confirm Password
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
                placeholder="Confirm your password"
              />
            </label>
          )}
        </div>

        {error && (
          <p className="mt-3 text-sm text-red-600 font-medium">{error}</p>
        )}

        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading}
          className="mt-6 w-full cursor-pointer bg-orange-500 hover:bg-orange-600 disabled:opacity-60 disabled:cursor-not-allowed text-white py-2 rounded-lg font-semibold transition-colors duration-300"
        >
          {loading ? "Please wait..." : isRegister ? "Create Account" : "Login"}
        </button>

        <p className="mt-4 text-sm text-slate-600">
          {isRegister ? (
            <>Already have an account? <button type="button" onClick={() => switchMode("login")} className="text-orange-600 font-semibold cursor-pointer hover:text-orange-700">Login</button></>
          ) : (
            <>If you don&apos;t have an account, click <button type="button" onClick={() => switchMode("register")} className="text-orange-600 font-semibold cursor-pointer hover:text-orange-700">Register</button>.</>
          )}
        </p>
      </motion.div>
    </motion.div>
  )
}
