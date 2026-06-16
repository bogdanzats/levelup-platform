"use client";

import { useEffect, useState } from "react";
import { User as UserIcon, Mail, Swords, Activity as ActivityIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import PremiumBadge from "@/components/PremiumBadge";
import RegistrationModal from "@/components/registrationModal";
import { useUserStore } from "@/store/useUserStore";
import { getUserAction } from "@/app/actions/user";

const XP_PER_LEVEL = 100;

// Representative practice rhythm. Real per-day tracking is not wired yet, so this
// is shown as a sample rather than claimed as live data.
const activityData = [
  { day: "Mon", minutes: 30 },
  { day: "Tue", minutes: 120 },
  { day: "Wed", minutes: 45 },
  { day: "Thu", minutes: 90 },
  { day: "Fri", minutes: 0 },
  { day: "Sat", minutes: 60 },
  { day: "Sun", minutes: 15 },
];

// Faint warm divider matching the lesson/landing glow language.
function GlowDivider() {
  return (
    <div aria-hidden="true" className="relative h-px w-full">
      <div className="absolute inset-0 bg-linear-to-r from-transparent via-orange-500/30 to-transparent" />
      <div className="absolute inset-x-0 -top-2 h-4 bg-linear-to-r from-transparent via-orange-500/10 to-transparent blur-md" />
    </div>
  );
}

export default function ProfilePage() {
  const [registrationModalOpen, setRegistrationModalOpen] = useState(false);
  const reduce = useReducedMotion() ?? false;
  const maxMinutes = Math.max(...activityData.map((d) => d.minutes));

  const setUser = useUserStore((state) => state.setUser);
  const isLoaded = useUserStore((state) => state.isLoaded);
  const name = useUserStore((state) => state.name);
  const email = useUserStore((state) => state.email);
  const level = useUserStore((state) => state.level);
  const xp = useUserStore((state) => state.xp);
  const isPremium = useUserStore((state) => state.isPremium);
  const completedIds = useUserStore((state) => state.completedIds);

  useEffect(() => {
    getUserAction().then((user) => {
      if (user) {
        setUser({ id: user.id, xp: user.xp, name: user.name, email: user.email, isPremium: user.isPremium, role: user.role as "USER" | "ADMIN", completedIds: user.completedExercise.map((e) => e.exerciseId) });
      }
    });
  }, [setUser]);

  const initials = name
    ? name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 3)
    : "";

  const xpInLevel = xp % XP_PER_LEVEL;
  const xpToNext = XP_PER_LEVEL - xpInLevel;
  const progress = Math.min(xpInLevel / XP_PER_LEVEL, 1);

  return (
    <div className="mx-auto w-full max-w-4xl px-6 pt-12 pb-16 space-y-10">
      <AnimatePresence>
        {registrationModalOpen && (
          <RegistrationModal onClose={() => setRegistrationModalOpen(false)} />
        )}
      </AnimatePresence>

      <header>
        <p className="font-mono text-xs text-orange-500">{"// profile"}</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-balance">Your progress</h1>
      </header>

      {/* Player panel — echoes the landing HUD */}
      <motion.section
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduce ? { duration: 0.2 } : { type: "spring", stiffness: 120, damping: 20 }}
        className="rounded-2xl border border-black/10 bg-card p-6 shadow-[0_1px_2px_rgba(0,0,0,0.06),0_24px_56px_-24px_rgba(249,115,22,0.28)] md:p-8 dark:border-white/10"
      >
        <div className="flex flex-col items-center gap-6 md:flex-row md:items-start">
          <div className="flex size-24 shrink-0 items-center justify-center rounded-2xl bg-orange-500/10 font-mono text-2xl font-bold text-orange-500 ring-1 ring-orange-500/20">
            {isLoaded ? (
              <span className="uppercase tabular-nums">{initials || <UserIcon className="h-10 w-10" />}</span>
            ) : (
              <UserIcon className="h-10 w-10" />
            )}
          </div>

          <div className="min-w-0 flex-1 text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
              <h2 className="text-2xl font-bold tracking-tight">{isLoaded ? name : "Guest player"}</h2>
              {isLoaded && isPremium && <PremiumBadge size={13} />}
              <span className="ml-auto hidden rounded-md bg-zinc-900 px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-white md:inline-block dark:bg-white dark:text-zinc-900">
                LVL {level}
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-center gap-2 font-mono text-sm text-muted-foreground md:justify-start">
              <Mail className="h-4 w-4 shrink-0" />
              <span className="truncate">{isLoaded ? email : "Not registered yet"}</span>
            </div>

            {/* XP progress to next level */}
            <div className="mt-6">
              <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
                <span>level {level}</span>
                <span className="tabular-nums">{xpInLevel} / {XP_PER_LEVEL} XP</span>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-orange-500/15">
                <motion.div
                  className="h-full w-full origin-left rounded-full bg-orange-500"
                  initial={{ scaleX: reduce ? progress : 0 }}
                  animate={{ scaleX: progress }}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 110, damping: 18, delay: 0.25 }}
                />
              </div>
            </div>

            {/* Stat strip — mirrors the HUD card body */}
            <dl className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-black/10 bg-black/5 font-mono dark:border-white/10 dark:bg-white/5">
              <Stat label="total xp" value={isLoaded ? `${xp}` : "—"} />
              <Stat label="exercises" value={isLoaded ? `${completedIds.length}` : "—"} />
              <Stat label="next lvl in" value={isLoaded ? `${xpToNext} XP` : "—"} />
            </dl>

            {!isLoaded && (
              <button
                type="button"
                onClick={() => setRegistrationModalOpen(true)}
                className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_-8px_rgba(249,115,22,0.6)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-orange-600 active:scale-[0.98]"
              >
                <Swords className="h-4 w-4" />
                Register / Login
              </button>
            )}
          </div>
        </div>
      </motion.section>

      {isLoaded && (
        <>
          <GlowDivider />

          {/* Activity */}
          <section>
            <div className="flex items-center gap-2">
              <ActivityIcon className="h-4 w-4 text-orange-500" />
              <p className="font-mono text-xs text-orange-500">{"// activity"}</p>
            </div>
            <h3 className="mt-1 text-xl font-bold tracking-tight">Practice rhythm</h3>
            <p className="mt-1 font-mono text-xs text-muted-foreground">Sample of daily practice time across a week.</p>

            <div className="mt-8 flex h-56 justify-between gap-2">
              {activityData.map((data) => {
                const heightPercent = maxMinutes > 0 ? (data.minutes / maxMinutes) * 100 : 0;
                return (
                  <div key={data.day} className="group flex h-full flex-1 flex-col items-center justify-end gap-1">
                    <span className="font-mono text-xs font-bold tabular-nums opacity-0 transition-opacity group-hover:opacity-100">
                      {Math.floor(data.minutes / 60)}h {data.minutes % 60}m
                    </span>
                    <div className="flex w-full max-w-10 flex-1 items-end overflow-hidden rounded-t-md bg-orange-500/10">
                      <motion.div
                        className="w-full origin-bottom rounded-t-md bg-orange-500 transition-colors group-hover:bg-orange-400"
                        style={{ height: `${heightPercent}%` }}
                        initial={{ scaleY: reduce ? 1 : 0 }}
                        whileInView={{ scaleY: 1 }}
                        viewport={{ once: true }}
                        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 18 }}
                      />
                    </div>
                    <span className="mt-1 font-mono text-xs uppercase text-muted-foreground">{data.day}</span>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-card px-3 py-3 text-center md:text-left">
      <dt className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-base font-bold tabular-nums">{value}</dd>
    </div>
  );
}
