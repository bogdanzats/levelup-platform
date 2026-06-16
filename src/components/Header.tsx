"use client"

import { AnimatePresence, motion } from "framer-motion"
import { Button } from "./ui/button"
import { Moon, Sun, User, Crown } from "lucide-react"
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import Link from "next/link"
import { useUserStore } from "@/store/useUserStore"
import { getUserAction } from "@/app/actions/user"
import { logoutAction } from "@/app/actions/auth"
import { useRouter, usePathname } from "next/navigation"
import { toast } from "sonner"

export default function Header() {
  const { setUser, logout } = useUserStore()
  const [mounted, setMounted] = useState(false)
  const [currentTooltipOpen, setCurrentTooltipOpen] = useState(false)
  const [profileTooltipOpen, setProfileTooltipOpen] = useState(false)
  const { theme, setTheme } = useTheme()
  const router = useRouter()

  const pathname = usePathname()
  const isHome = pathname === "/"

  const xp = useUserStore((state) => state.xp)
  const level = useUserStore((state) => state.level)
  const isLoaded = useUserStore((state) => state.isLoaded)
  const isPremium = useUserStore((state) => state.isPremium)
  const role = useUserStore((state) => state.role)
  const xpForNextLevel = level * 100 - xp

  useEffect(() => {
    getUserAction().then((user) => {
      if (user) {
        setUser({
          id: user.id,
          xp: user.xp,
          name: user.name,
          email: user.email,
          isPremium: user.isPremium,
          role: user.role as "USER" | "ADMIN",
          completedIds: user.completedExercise.map((e) => e.exerciseId),
        })
      }
    })
  }, [])

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  async function handleLogout() {
    await logoutAction()
    logout()
    toast.success("Logged out successfully")
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-10 bg-background/75 backdrop-blur-xl">
      {/* Soft luminous edge — a faint warm hairline instead of a hard divider */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-full h-px bg-linear-to-r from-transparent via-orange-500/20 to-transparent" />
      <div className="relative flex items-center justify-between px-3 sm:px-6 h-16">
        {/* Left — logo */}
        <Link href="/">
          <motion.h1
            className="text-2xl sm:text-3xl font-bold select-none"
            initial={{ scale: 1, filter: "drop-shadow(0px 0px 0px rgba(249, 115, 22, 0))" }}
            whileHover={{
              scale: 1.05,
              filter: ["drop-shadow(0px 0px 8px rgba(249, 115, 22, 0.6))"],
            }}
          >
            LEVEL<span className="text-orange-500 underline">UP</span>
          </motion.h1>
        </Link>

        {/* Center — current level */}
        <Tooltip delayDuration={100} open={currentTooltipOpen} onOpenChange={setCurrentTooltipOpen}>
          <TooltipTrigger asChild>
            <motion.div
              className="absolute left-1/2 -translate-x-1/2 hidden sm:flex items-center text-base sm:text-xl text-muted-foreground italic cursor-default"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.1 }}
              onClick={() => setCurrentTooltipOpen((prev) => !prev)}
            >
              Current lvl: {level}
            </motion.div>
          </TooltipTrigger>
          <TooltipContent>
            <p>{xpForNextLevel} XP for the next LvL</p>
          </TooltipContent>
        </Tooltip>

        {/* Right — nav */}
        <ul className="flex items-center justify-end gap-1 sm:gap-2">
          {isHome && (
            <>
              <Button
                className="cursor-pointer bg-transparent text-foreground/70 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-orange-500/10 hover:text-foreground -mr-3.75"
                onClick={() => document.querySelector("#about")?.scrollIntoView({ behavior: "smooth", block: "start" })}
              >
                <Link href="#">
                  <li className="cursor-pointer text-base sm:text-lg">About</li>
                </Link>
              </Button>

              <Button
                className="cursor-pointer bg-transparent text-foreground/70 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-orange-500/10 hover:text-foreground"
                onClick={() => document.querySelector("#first-card")?.scrollIntoView({ behavior: "smooth", block: "start" })}
              >
                <Link href="#">
                  <li className="cursor-pointer p-1 text-base sm:text-lg">Lessons</li>
                </Link>
              </Button>
            </>
          )}

          {(!isLoaded || !isPremium) && (
            <li>
              <Button className="cursor-pointer gap-1.5 bg-linear-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white border-0 font-semibold shadow-sm transition-all duration-300 ease-out hover:scale-105 hover:shadow-[0_0_22px_-4px_rgba(249,115,22,0.75)]">
                <Crown className="w-4 h-4" />
                <span className="hidden sm:inline">Premium</span>
              </Button>
            </li>
          )}

          <li>
            {!mounted ? (
              <Button variant="outline" size="icon" disabled className="opacity-0">
                <span className="sr-only">Theme</span>
              </Button>
            ) : (
              <Button className="cursor-pointer transition-all duration-300 ease-out hover:scale-110 hover:border-orange-500/50 hover:text-orange-500 hover:shadow-[0_0_18px_-2px_rgba(249,115,22,0.55)]" variant="outline" size="icon" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
                <AnimatePresence mode="wait">
                  {theme === "light" ? (
                    <motion.span
                      key="sun"
                      className="flex"
                      initial={{ opacity: 0, rotate: -45, y: -4, scale: 0.9 }}
                      animate={{ opacity: 1, rotate: 0, y: 0, scale: 1 }}
                      exit={{ opacity: 0, rotate: 45, y: 4, scale: 0.9 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Sun />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="moon"
                      className="flex"
                      initial={{ opacity: 0, rotate: 45, y: -4, scale: 0.9 }}
                      animate={{ opacity: 1, rotate: 0, y: 0, scale: 1 }}
                      exit={{ opacity: 0, rotate: -45, y: 4, scale: 0.9 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Moon />
                    </motion.span>
                  )}
                </AnimatePresence>
              </Button>
            )}
          </li>

          <Tooltip delayDuration={100} open={profileTooltipOpen} onOpenChange={setProfileTooltipOpen}>
            <TooltipTrigger asChild>
              <li onClick={() => setProfileTooltipOpen((prev) => !prev)}>
                <Button className="cursor-pointer transition-all duration-300 ease-out hover:scale-110 hover:border-orange-500/50 hover:text-orange-500 hover:shadow-[0_0_18px_-2px_rgba(249,115,22,0.55)]" variant="outline" size="icon">
                  <User />
                </Button>
              </li>
            </TooltipTrigger>
            <TooltipContent className="flex flex-col justify-center items-center text-center gap-0 p-0">
              <Link href="/profile" className="w-full px-3 py-2 rounded-t-sm cursor-pointer transition-colors duration-400 ease-out hover:bg-background/50">
                <div>Profile</div>
              </Link>
              <span className="bg-linear-to-r from-orange-500 to-yellow-400 rounded-full h-0.5 w-2/3" />
              <Link href="/settings" className="w-full px-3 py-2 cursor-pointer transition-colors duration-400 ease-out hover:bg-background/50">
                <div>Settings</div>
              </Link>
              {isLoaded && role === "ADMIN" && (
                <>
                  <span className="bg-linear-to-r from-orange-500 to-yellow-400 rounded-full h-0.5 w-2/3" />
                  <Link href="/admin" className="w-full px-3 py-2 cursor-pointer transition-colors duration-400 ease-out hover:bg-background/50 text-orange-500 font-semibold">
                    <div>Admin Panel</div>
                  </Link>
                </>
              )}
              {isLoaded && (
                <>
                  <span className="bg-linear-to-r from-orange-500 to-yellow-400 rounded-full h-0.5 w-2/3" />
                  <button
                    onClick={handleLogout}
                    className="w-full px-3 py-2 rounded-b-sm cursor-pointer transition-colors duration-400 ease-out hover:bg-background/50 text-red-500"
                  >
                    Logout
                  </button>
                </>
              )}
            </TooltipContent>
          </Tooltip>
        </ul>
      </div>
    </header>
  )
}
