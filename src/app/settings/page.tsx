"use client"

import { useState } from "react"
import { useUserStore } from "@/store/useUserStore"

const getSettingsSections = (email: string | null) => [
  {
    id: "account",
    label: "Account",
    title: "Account settings",
    description: "Manage your email, password, and other account details to keep your profile secure and up to date.",
    content: (
      <div className="space-y-5">
        <div className="space-y-2">
          <p className="text-sm text-foreground/80">Email</p>
          <div className="rounded-2xl border border-muted/20 bg-foreground/80 p-4 text-sm text-background">{email}</div>
        </div>
        <div className="space-y-2">
          <p className="text-sm text-foreground/80">Password</p>
          <div className="rounded-2xl border border-muted/20 bg-foreground/80 p-4 text-sm text-background">********</div>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 cursor-pointer">Change password</button>
          <button className="rounded-xl border border-muted/20 px-4 py-2 text-sm text-foreground transition hover:bg-muted/20 cursor-pointer">Update email</button>
        </div>
      </div>
    ),
  },
  {
    id: "notifications",
    label: "Notifications",
    title: "Notifications preferences",
    description: "Choose how you want to receive notifications: email, mobile push notifications, and system alerts.",
    content: (
      <div className="space-y-5">
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Email alerts</p>
          <p className="text-sm text-muted-foreground">Receive news and notifications about changes.</p>
        </div>
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Push notifications</p>
          <p className="text-sm text-muted-foreground">Trigger alerts on your mobile device for new messages.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 cursor-pointer">Manage channels</button>
          <button className="rounded-xl border border-muted/20 px-4 py-2 text-sm text-foreground transition hover:bg-muted/20 cursor-pointer">Mute all</button>
        </div>
      </div>
    ),
  },
  {
    id: "privacy",
    label: "Privacy",
    title: "Privacy controls",
    description: "Manage the visibility of your data, app access, and cookie behavior.",
    content: (
      <div className="space-y-5">
        <div className="space-y-2">
          <p className="text-sm text-foreground/80">Profile visibility</p>
          <div className="rounded-2xl border border-muted/20 bg-foreground/80 p-4 text-sm text-background">Only you</div>
        </div>
        <div className="space-y-2">
          <p className="text-sm text-foreground/80">Connected apps</p>
          <div className="rounded-2xl border border-muted/20 bg-foreground/80 p-4 text-sm text-background">3 apps have access</div>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 cursor-pointer">Review permissions</button>
          <button className="rounded-xl border border-muted/20 px-4 py-2 text-sm text-foreground transition hover:bg-muted/20 cursor-pointer">Privacy policy</button>
        </div>
      </div>
    ),
  },
  // {
  //   id: "appearance",
  //   label: "Appearance",
  //   title: "Display options",
  //   description: "Choose light or dark theme, font size, and interface style.",
  //   content: (
  //     <div className="space-y-5">
  //       <div className="space-y-2">
  //         <p className="text-sm text-foreground/80">Theme</p>
  //         <div className="rounded-2xl border border-muted/20 bg-white p-4 text-sm text-foreground">Light mode selected</div>
  //       </div>
  //       <div className="space-y-2">
  //         <p className="text-sm text-foreground/80">Font size</p>
  //         <div className="rounded-2xl border border-muted/20 bg-white p-4 text-sm text-foreground">Medium</div>
  //       </div>
  //       <div className="flex flex-col gap-3 sm:flex-row">
  //         <button className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 cursor-pointer">Switch theme</button>
  //         <button className="rounded-xl border border-muted/20 px-4 py-2 text-sm text-foreground transition hover:bg-muted/20 cursor-pointer">Text size</button>
  //       </div>
  //     </div>
  //   ),
  // },
  {
    id: "integrations",
    label: "Integrations",
    title: "Connected services",
    description: "Look at connected applications and add new integrations.",
    content: (
      <div className="space-y-5">
        <div className="space-y-2">
          <p className="text-sm text-foreground/80">GitHub</p>
          <div className="rounded-2xl border border-muted/20 bg-foreground/80 p-4 text-sm text-background">Connected</div>
        </div>
        <div className="space-y-2">
          <p className="text-sm text-foreground/80">Slack</p>
          <div className="rounded-2xl border border-muted/20 bg-foreground/80 p-4 text-sm text-background">Not connected</div>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button className="rounded-xl bg-slate-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 cursor-pointer">Connect service</button>
          <button className="rounded-xl border border-muted/20 px-4 py-2 text-sm text-foreground transition hover:bg-muted/20 cursor-pointer">Manage apps</button>
        </div>
      </div>
    ),
  },
]

export default function SettingsPage() {
  const email = useUserStore((state) => state.email)
  const settingsSections = getSettingsSections(email)
  const [activeSection, setActiveSection] = useState(settingsSections[0].id)
  const currentSection = settingsSections.find((section) => section.id === activeSection)

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">Settings</h1>
        </div>

        <div className="flex flex-col gap-6 lg:flex-row">
          <aside className="basis-[24%] border-r border-foreground/30 mr-10 pr-10">
            <nav className="space-y-1">
              {settingsSections.map((section) => {
                const isActive = section.id === activeSection
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => setActiveSection(section.id)}
                    className={`w-full cursor-pointer pl-4 rounded-xl px-0 py-2 text-left text-sm transition ${isActive ? "text-foreground font-semibold" : "text-foreground/70 hover:bg-muted-foreground/20"}`}
                  >
                    {section.label}
                  </button>
                )
              })}
            </nav>

            <div className="mt-8 border-t border-muted/20 pt-5">
              <button className="w-full cursor-pointer rounded-xl bg-red-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-red-500">
                Log out
              </button>
            </div>
          </aside>

          <main className="flex-1">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-foreground">{currentSection?.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{currentSection?.description}</p>
            </div>

            <div className="min-h-[420px] rounded-2xl border border-muted/20 bg-background/50 p-6 text-sm text-muted-foreground">
              {currentSection?.content}
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
