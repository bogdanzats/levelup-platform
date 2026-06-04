"use client"

import { Button } from "@/components/ui/button"
import { AnimatePresence, motion } from "framer-motion"
import { useEffect, useState } from "react"
import RegistrationModal from "@/components/registrationModal";
import ArrowToTop from "@/components/ArrowToTop";
import Link from "next/dist/client/link";
import { useUserStore } from "@/store/useUserStore";

function SkeletonCard() {
  return (
    <div className="w-full md:w-1/3 h-48 rounded-xl border border-orange-500 bg-slate-200 dark:bg-slate-800 p-4 animate-pulse cursor-pointer
       hover:border-orange-500 hover:shadow-[0_0_30px_rgba(249,115,22,0.5)] transition-all duration-300 -translate-y-1 hover:scale-[1.01]"
    >
      <div className="h-10 w-2/3 rounded-full bg-slate-300 dark:bg-slate-700" />
      <div className="mt-4 space-y-3">
        <div className="h-4 w-full rounded-full bg-slate-300 dark:bg-slate-700" />
        <div className="h-4 w-5/6 rounded-full bg-slate-300 dark:bg-slate-700" />
      </div>
    </div>
  )
}

export default function Home() {
  // Scroll to top button visibility state
  const [isVisible, setIsVisible] = useState(false);
  const isLoaded = useUserStore((s) => s.isLoaded)
  const [registrationModalOpen, setRegistrationModalOpen] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 100) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };
  // Scroll to top button end

  // Registration modal logic (placeholder for future implementation)
  const openRegistrationModal = () => {
    setRegistrationModalOpen(true);
  };

  const closeRegistrationModal = () => {
    setRegistrationModalOpen(false);
  };

  return (
    <>
      <AnimatePresence>
        {registrationModalOpen ? <RegistrationModal onClose={closeRegistrationModal} /> : null}
      </AnimatePresence>

      <main className="space-y-16 px-4 py-10">
        {/* Description of the app */}
        <section className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-5xl flex-col justify-center items-center gap-6 text-center">
          <h2 className="text-4xl font-semibold">Welcome to LEVEL<span className="text-orange-500 underline">UP</span>!</h2>
          <p className="text-muted-foreground max-w-3xl">
            Level Up Your Reality: The Gamified Roadmap for Developers.
            LevelUp transforms your daily coding grind into an epic RPG adventure.
            Complete real-world tasks to earn XP, unlock achievements, and visualize your progress from a beginner to a tech legend.
          </p>
          <motion.p
            className="relative inline-block font-bold text-2xl"
            initial="initial"
            whileHover="animate"
          >
            Your journey to mastering the fullstack starts here!
            <motion.span
              className="absolute -bottom-2 left-0 h-0.5 rounded-full bg-linear-to-r from-orange-500 to-yellow-400"
              variants={{
                initial: { width: "70px", left: "50%", translateX: "-50%" },
                animate: { left: "50%", width: "100%", translateX: "-50%" }
              }}
              transition={{ duration: 0.4 }}
            />
          </motion.p>
          <Button
            className="cursor-pointer"
            onClick={() => {
              if (isLoaded) {
                document.querySelector("#first-card")?.scrollIntoView({ behavior: "smooth", block: "start" })
              } else {
                openRegistrationModal()
              }
            }}
          >
            Start Your Journey
          </Button>
        </section>

        {/* About section */}
        <section id="about" className="scroll-mt-26 py-20 max-w-5xl mx-auto px-4">
          <div className=""></div>
          <h2 className="text-4xl font-bold mb-12 text-center">
            About the <span className="text-orange-500">Mission</span>
          </h2>
          
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left part: Text */}
            <div className="space-y-6">
              <p className="text-lg text-muted-foreground leading-relaxed">
                LEVELUP — it's not just a course, it&apos;s a gamified roadmap for developers. We turn your coding journey into an epic RPG adventure, where you earn XP by completing real-world tasks and visualize your progress from a beginner to a tech legend. 
              </p>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Our mission is to make learning fullstack development engaging, rewarding, and fun. We believe that by gamifying the learning process, we can help developers stay motivated, track their progress, and ultimately achieve mastery in the most in-demand tech skills.
              </p>
            </div>

            {/* Right part: Visual element */}
            <div className="bg-orange-500/5 border border-orange-500/20 rounded-3xl p-8 aspect-video flex items-center justify-center relative overflow-hidden">
                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-orange-500/10 blur-3xl rounded-full" />
                <span className="text-orange-500 font-mono text-xl uppercase tracking-widest">
                  System.initialize()
                </span>
            </div>
          </div>
        </section>

        {/* Lessons section */}
        <section className="space-y-8">
          <div
            id="first-card"
            className="scroll-mt-20 flex flex-col gap-6 md:flex-row md:items-center max-w-6xl mx-auto"
          >
            <Link href="lessons/frontEndLesson" className="contents">
              <SkeletonCard />
            </Link>
            <div className="w-full md:w-1/2 space-y-4">
              <Link href="lessons/frontEndLesson" className="contents">
                <div className="inline-flex items-center gap-2 group cursor-pointer">
                  <h2 className="text-2xl font-semibold">
                    Level 1: Mastering the latest frontend
                  </h2>
                  <span className="inline-block opacity-0 -translate-x-2 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0">
                    &gt;
                  </span>
                </div>
              </Link>
              <p className="text-muted-foreground">
                Master the modern web stack. You will learn to build high-performance apps using 
                HTML5, TypeScript, and React with Next.js 15. 
                Style everything with Tailwind CSS, 
                use shadcn/ui for fast UI building, 
                and add polish with Framer Motion animations.
              </p>
              <p className="text-muted-foreground text-xs">
                Max XP for this level: <span className="font-bold text-orange-500">100 XP</span>
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-6 md:flex-row md:items-center max-w-6xl mx-auto">
            <Link href="lessons/backEndLesson" className="contents">
              <SkeletonCard />
            </Link>
            <div className="w-full md:w-1/2 space-y-4">
              <Link href="lessons/backEndLesson" className="contents">
                <div className="inline-flex items-center gap-2 group cursor-pointer">
                  <h2 className="text-2xl font-semibold">
                    Level 2: Backend & Secure Logic
                  </h2>
                  <span className="inline-block opacity-0 -translate-x-2 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0">
                    &gt;
                  </span>
                </div>
              </Link>
              <p className="text-muted-foreground">
                Build the brain of your application. Master server-side logic with 
                Node.js and Prisma ORM, connect PostgreSQL databases, 
                and implement bulletproof security using NextAuth.js with JWT and Middleware protection.
              </p>
              <p className="text-muted-foreground text-xs">
                Max XP for this level: <span className="font-bold text-orange-500">100 XP</span>
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-6 md:flex-row md:items-center max-w-6xl mx-auto">
            <Link href="lessons/deploymentLesson" className="contents">
              <SkeletonCard />
            </Link>
            <div className="w-full md:w-1/2 space-y-4">
              <Link href="lessons/deploymentLesson" className="contents">
                <div className="inline-flex items-center gap-2 group cursor-pointer">
                  <h2 className="text-2xl font-semibold">
                    Level 3: Global State & Deployment
                  </h2>
                  <span className="inline-block opacity-0 -translate-x-2 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0">
                    &gt;
                  </span>
                </div>
              </Link>
              <p className="text-muted-foreground">
                Scale and launch like a pro. Manage complex data flows with Zustand, 
                optimize performance using Advanced Patterns, 
                and deploy your fullstack masterpiece to Vercel with automated CI/CD pipelines.
              </p>
              <p className="text-muted-foreground text-xs">
                Max XP for this level: <span className="font-bold text-orange-500">100 XP</span>
              </p>
            </div>
          </div>
        </section>
        <ArrowToTop isVisible={isVisible} scrollToTop={scrollToTop} />
      </main>
    </>
  )
}