export const revalidate = 3600

import Link from "next/link"
import { prisma } from "@/lib/prisma"
import StartJourneyButton from "@/components/StartJourneyButton"
import ScrollToTopButton from "@/components/ScrollToTopButton"
import RevealOnScroll from "@/components/RevealOnScroll"
import HeroHud from "@/components/HeroHud"

const LEVELS = [
  {
    slug: "frontEndLesson",
    href: "/lessons/frontEndLesson",
    index: "01",
    title: "Level 01 — Frontend foundations",
    description:
      "Build high-performance apps with HTML5, TypeScript, and React on Next.js 16. Style with Tailwind CSS and shadcn/ui, then add motion with Framer Motion.",
    chips: ["React", "Next.js 16", "Tailwind"],
  },
  {
    slug: "backEndLesson",
    href: "/lessons/backEndLesson",
    index: "02",
    title: "Level 02 — Backend & auth",
    description:
      "Write the server side: Node.js with Prisma ORM on PostgreSQL, plus authentication with JWT sessions and middleware-protected routes.",
    chips: ["Node.js", "Prisma", "PostgreSQL"],
  },
  {
    slug: "deploymentLesson",
    href: "/lessons/deploymentLesson",
    index: "03",
    title: "Level 03 — State, scale & deploy",
    description:
      "Manage app-wide state with Zustand, apply advanced performance patterns, and ship to Vercel with an automated CI/CD pipeline.",
    chips: ["Zustand", "Vercel", "CI/CD"],
  },
]

export default async function Home() {
  // Max XP per level = sum of every exercise's xpReward (full reward, no hints used).
  const exercises = await prisma.exercise.findMany({
    where: { lessonSlug: { in: LEVELS.map((l) => l.slug) } },
    select: { lessonSlug: true, xpReward: true },
  })

  const maxXpBySlug = exercises.reduce<Record<string, number>>((acc, ex) => {
    acc[ex.lessonSlug] = (acc[ex.lessonSlug] ?? 0) + ex.xpReward
    return acc
  }, {})

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      {/* Hero */}
      <section className="relative flex min-h-[calc(100dvh-4rem)] items-center py-24">
        {/* Background ambience */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-32 -right-24 h-136 w-136 bg-[radial-gradient(circle_at_center,rgba(249,115,22,0.07),transparent_70%)]" />
          <div className="absolute inset-0 opacity-40 bg-[radial-gradient(rgba(0,0,0,0.07)_1px,transparent_1px)] bg-size-[22px_22px] mask-[linear-gradient(to_bottom,black_25%,transparent_85%)]" />
        </div>

        <div className="grid w-full items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <RevealOnScroll>
              <p className="font-mono text-sm text-muted-foreground">
                {"// gamified roadmap for developers"}
              </p>
            </RevealOnScroll>
            <RevealOnScroll delay={0.08}>
              <h1 className="mt-4 text-5xl leading-[1.05] font-extrabold tracking-tight text-balance lg:text-6xl">
                Code. Earn XP. <span className="text-orange-500">Level up.</span>
              </h1>
            </RevealOnScroll>
            <RevealOnScroll delay={0.16}>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground">
                Three levels of real-world tasks — from your first React component to a
                deployed fullstack app. Every exercise pays out XP.
              </p>
            </RevealOnScroll>
            <RevealOnScroll delay={0.24}>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                <StartJourneyButton />
                <a
                  href="#first-card"
                  className="rounded-md font-mono text-sm text-muted-foreground transition-colors hover:text-orange-600 focus-visible:ring-2 focus-visible:ring-orange-500/50 focus-visible:outline-none"
                >
                  See the three levels ↓
                </a>
              </div>
            </RevealOnScroll>
          </div>
          <div className="lg:col-span-5">
            <HeroHud />
          </div>
        </div>
      </section>

      {/* Quest path */}
      <section className="py-24">
        <RevealOnScroll className="mb-16">
          <p className="font-mono text-sm text-muted-foreground">{"// your roadmap"}</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-balance lg:text-4xl">
            Three levels. One shipped app.
          </h2>
        </RevealOnScroll>

        <div className="relative">
          {/* Dashed connector line */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-4 border-l-2 border-dashed border-orange-500/30 lg:left-1/2"
          />

          <div className="space-y-12 lg:space-y-16">
            {LEVELS.map((level, i) => {
              const isFirst = i === 0
              const onLeft = i % 2 === 0
              const levelMaxXp = maxXpBySlug[level.slug] ?? 0
              return (
                <div
                  key={level.href}
                  id={isFirst ? "first-card" : undefined}
                  className="relative scroll-mt-24 pl-12 lg:pl-0"
                >
                  {/* Node on the connector line */}
                  <span
                    aria-hidden="true"
                    className={`absolute top-10 left-4 size-4 -translate-x-1/2 rounded-full lg:left-1/2 ${
                      isFirst
                        ? "bg-orange-500"
                        : "border-2 border-orange-500/40 bg-background"
                    }`}
                  />

                  <RevealOnScroll
                    direction={onLeft ? "left" : "right"}
                    className={onLeft ? "lg:w-1/2 lg:pr-12" : "lg:ml-auto lg:w-1/2 lg:pl-12"}
                  >
                    <Link
                      href={level.href}
                      className="group block rounded-2xl border border-black/10 bg-card p-6 dark:border-white/10 shadow-[0_1px_2px_rgba(0,0,0,0.06),0_12px_32px_-12px_rgba(249,115,22,0.18)] transition duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_2px_4px_rgba(0,0,0,0.06),0_20px_44px_-12px_rgba(249,115,22,0.3)] focus-visible:ring-2 focus-visible:ring-orange-500/50 focus-visible:outline-none lg:p-8"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <span
                          className={`font-mono text-5xl font-bold tabular-nums ${
                            isFirst ? "text-orange-500" : "text-black/15 dark:text-white/15"
                          }`}
                        >
                          {level.index}
                        </span>
                        {isFirst && (
                          <span className="rounded-sm bg-orange-500 px-2 py-1 font-mono text-[10px] tracking-widest text-white uppercase">
                            Start here
                          </span>
                        )}
                      </div>

                      <h3 className="mt-4 text-xl font-semibold tracking-tight lg:text-2xl">
                        {level.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                        {level.description}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {level.chips.map((chip) => (
                          <span
                            key={chip}
                            className="rounded-md border border-orange-500/20 bg-orange-500/10 px-2 py-0.5 font-mono text-xs text-orange-700 dark:text-orange-400"
                          >
                            {chip}
                          </span>
                        ))}
                      </div>

                      <div className="mt-6 flex items-center justify-between gap-4">
                        <span className="rounded-md bg-orange-500/10 px-2 py-1 font-mono text-xs tabular-nums text-orange-700 dark:text-orange-400">
                          REWARD: {levelMaxXp} XP
                        </span>
                        <span className="font-mono text-sm text-muted-foreground transition-colors duration-300 ease-out group-hover:text-orange-600">
                          Start level{" "}
                          <span className="inline-block transition-transform duration-300 ease-out group-hover:translate-x-1">
                            →
                          </span>
                        </span>
                      </div>
                    </Link>
                  </RevealOnScroll>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="scroll-mt-24 py-24">
        <RevealOnScroll className="mb-16">
          <p className="font-mono text-sm text-muted-foreground">{"// the mission"}</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-balance lg:text-4xl">
            Learning that plays like a game
          </h2>
        </RevealOnScroll>

        <div className="grid items-center gap-12 lg:grid-cols-2">
          <RevealOnScroll direction="left">
            <div className="max-w-prose space-y-6">
              <p className="leading-relaxed text-muted-foreground">
                LevelUp turns fullstack practice into a game loop: complete a real task,
                earn XP, watch your level climb. Exercises come as bug fixes, drag-and-drop
                code completion, and quiz games — not slide decks.
              </p>
              <p className="leading-relaxed text-muted-foreground">
                The grind stays visible. Every session logs your progress, so motivation
                comes from momentum you can actually see, one exercise at a time.
              </p>
            </div>
          </RevealOnScroll>

          <RevealOnScroll direction="right">
            <div className="rotate-1 overflow-hidden rounded-xl bg-zinc-950 font-mono text-sm shadow-[0_2px_4px_rgba(0,0,0,0.1),0_20px_48px_-16px_rgba(249,115,22,0.3)]">
              <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
                <span aria-hidden="true" className="h-[10px] w-[10px] rounded-full bg-red-500" />
                <span aria-hidden="true" className="h-[10px] w-[10px] rounded-full bg-yellow-500" />
                <span aria-hidden="true" className="h-[10px] w-[10px] rounded-full bg-green-500" />
                <span className="ml-2 text-xs text-zinc-500">levelup — session</span>
              </div>
              <div className="space-y-2 px-5 py-5">
                <p className="text-zinc-400">$ levelup start --level 1</p>
                <p className="text-zinc-300">task completed: fix-the-bug</p>
                <p className="text-orange-400">+35 XP</p>
                <p className="text-zinc-300">task completed: drag-drop-binding</p>
                <p className="font-semibold text-orange-400">LEVEL UP → LVL 2</p>
                <p className="text-zinc-400">
                  $ <span className="motion-safe:animate-pulse">▌</span>
                </p>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      <ScrollToTopButton />
    </div>
  )
}
