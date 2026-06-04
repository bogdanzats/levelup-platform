"use client";

import { useState } from "react";
import { User as UserIcon, Mail, Trophy, Swords, Clock, BarChart3 } from "lucide-react";
import PremiumBadge from "@/components/PremiumBadge";
import { Button } from "@/components/ui/button";
import RegistrationModal from "@/components/registrationModal";
import { AnimatePresence } from "framer-motion";
import { useUserStore } from "@/store/useUserStore";
import { getUserAction } from "@/app/actions/user";
import { useEffect } from "react";

const activityData = [
  { day: "Mon", minutes: 30 },
  { day: "Tue", minutes: 120 },
  { day: "Wed", minutes: 45 },
  { day: "Thu", minutes: 90 },
  { day: "Fri", minutes: 0 },
  { day: "Sat", minutes: 60 },
  { day: "Sun", minutes: 15 },
];

export default function ProfilePage() {
  const [registrationModalOpen, setRegistrationModalOpen] = useState(false);
  const maxMinutes = Math.max(...activityData.map((d) => d.minutes));

  const setUser = useUserStore((state) => state.setUser);
  const isLoaded = useUserStore((state) => state.isLoaded);
  const name = useUserStore((state) => state.name);
  const email = useUserStore((state) => state.email);
  const level = useUserStore((state) => state.level);
  const xp = useUserStore((state) => state.xp);
  const isPremium = useUserStore((state) => state.isPremium);

  useEffect(() => {
    getUserAction().then((user) => {
      if (user) {
        setUser({ id: user.id, xp: user.xp, name: user.name, email: user.email, isPremium: user.isPremium, role: user.role as "USER" | "ADMIN", completedIds: user.completedExercise.map((e) => e.exerciseId) });
      }
    });
  }, []);

  const initials = name
    ? name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2)
    : "";

  return (
    <div className="max-w-4xl mx-auto p-6 pt-12 w-full space-y-8">
      <AnimatePresence>
        {registrationModalOpen && (
          <RegistrationModal onClose={() => setRegistrationModalOpen(false)} />
        )}
      </AnimatePresence>

      <h1 className="text-3xl font-bold mb-8">User Profile</h1>

      <div className="bg-card border rounded-2xl p-6 md:p-10 flex flex-col md:flex-row gap-8 items-center md:items-start shadow-sm">
        <div className="w-32 h-32 rounded-full bg-orange-500/10 border-4 border-orange-500/20 flex items-center justify-center text-orange-500 shrink-0 relative overflow-hidden">
          {isLoaded ? (
            <span className="text-4xl font-bold uppercase">{initials}</span>
          ) : (
            <UserIcon className="w-16 h-16" />
          )}
        </div>

        <div className="flex-1 text-center md:text-left space-y-4">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              {isLoaded ? name : "Guest Player"}
              {isLoaded && isPremium && <PremiumBadge size={20} />}
            </h2>
            <div className="flex items-center justify-center md:justify-start gap-2 text-muted-foreground mt-1">
              <Mail className="w-4 h-4" />
              <span>{isLoaded ? email : "Not registered yet"}</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center md:justify-start gap-4 pt-4">
            <div className="flex items-center gap-2 bg-muted px-4 py-2 rounded-lg">
              <Trophy className="w-5 h-5 text-yellow-500" />
              <span className="font-bold">Level {level}</span>
            </div>
            <div className="flex items-center gap-2 bg-muted px-4 py-2 rounded-lg">
              <Swords className="w-5 h-5 text-orange-500" />
              <span className="font-bold">{xp} XP</span>
            </div>
          </div>

          {!isLoaded && (
            <div className="pt-4">
              <Button
                className="bg-orange-500 hover:bg-orange-600 text-white cursor-pointer"
                onClick={() => setRegistrationModalOpen(true)}
              >
                Register / Login
              </Button>
            </div>
          )}
        </div>
      </div>

      {isLoaded && (
        <div className="bg-card border rounded-2xl p-6 md:p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-6">
            <BarChart3 className="w-5 h-5 text-orange-500" />
            <h3 className="text-xl font-bold">Weekly Activity</h3>
          </div>

          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-8">
            <Clock className="w-4 h-4" />
            <span>Time spent learning this week.</span>
          </div>

          <div className="h-56 flex justify-between gap-2 pt-4 mt-4">
            {activityData.map((data, index) => {
              const heightPercent = maxMinutes > 0 ? (data.minutes / maxMinutes) * 100 : 0;
              return (
                <div key={index} className="h-full flex flex-col justify-end items-center gap-1 flex-1 group">
                  <span className="text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                    {Math.floor(data.minutes / 60)}h {data.minutes % 60}m
                  </span>
                  <div className="w-full max-w-10 flex-1 flex items-end rounded-t-md bg-orange-500/10 overflow-hidden">
                    <div
                      className="w-full bg-orange-500 rounded-t-md transition-all duration-500 ease-out group-hover:bg-orange-400"
                      style={{ height: `${Math.max(heightPercent)}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground font-medium uppercase mt-1">
                    {data.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
