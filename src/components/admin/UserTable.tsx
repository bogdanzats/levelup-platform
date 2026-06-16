"use client"

import { useState, useTransition } from "react"
import { Crown, Trash2, UserX, UserCheck, Pencil, Check, X } from "lucide-react"
import {
  deleteUserAction,
  deactivateUserAction,
  reactivateUserAction,
  renameUserAction,
  togglePremiumAction,
} from "@/app/actions/admin"

type AdminUser = {
  id: string
  name: string
  email: string
  level: number
  xp: number
  role: string
  isPremium: boolean
  deactivatedAt: Date | null
  exerciseCount: number
  lastActive: Date | null
}

function formatDate(date: Date | null) {
  if (!date) return "—"
  return new Date(date).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
}

const iconBtn = "flex size-7 cursor-pointer items-center justify-center rounded-md transition-all duration-200 hover:bg-black/5 active:scale-95 disabled:pointer-events-none disabled:opacity-30 dark:hover:bg-white/10"

function UserRow({ user, onRefresh }: { user: AdminUser; onRefresh: () => void }) {
  const [isPending, startTransition] = useTransition()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [editing, setEditing] = useState(false)
  const [nameInput, setNameInput] = useState(user.name)

  function run(action: () => Promise<unknown>) {
    startTransition(async () => {
      await action()
      onRefresh()
    })
  }

  function handleRename() {
    if (nameInput.trim() === user.name) { setEditing(false); return }
    run(() => renameUserAction(user.id, nameInput))
    setEditing(false)
  }

  const isDeactivated = user.deactivatedAt !== null

  return (
    <tr className={`border-b border-black/5 text-sm transition-colors hover:bg-black/2 dark:border-white/5 dark:hover:bg-white/2 ${isDeactivated ? "opacity-50" : ""}`}>
      {/* Name */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          {editing ? (
            <div className="flex items-center gap-1">
              <input
                autoFocus
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleRename(); if (e.key === "Escape") setEditing(false) }}
                className="w-32 rounded-md border border-black/10 bg-background px-2 py-0.5 text-sm text-foreground outline-none focus:border-orange-500 dark:border-white/15"
              />
              <button onClick={handleRename} className={`${iconBtn} text-emerald-500`}><Check size={14} /></button>
              <button onClick={() => setEditing(false)} className={`${iconBtn} text-muted-foreground`}><X size={14} /></button>
            </div>
          ) : (
            <>
              <span className="font-medium text-foreground">{user.name}</span>
              {user.isPremium && <Crown size={14} className="text-orange-500" />}
              <button onClick={() => setEditing(true)} className={`${iconBtn} ml-1 text-muted-foreground/40 hover:text-foreground`}><Pencil size={12} /></button>
            </>
          )}
        </div>
        <div className="font-mono text-xs text-muted-foreground">{user.email}</div>
      </td>

      {/* Level / XP */}
      <td className="px-4 py-3 font-mono text-foreground tabular-nums">
        Lvl {Math.floor(user.xp / 100) + 1} <span className="text-xs text-muted-foreground">/ {user.xp} XP</span>
      </td>

      {/* Exercises */}
      <td className="px-4 py-3 font-mono text-foreground tabular-nums">{user.exerciseCount}</td>

      {/* Last active */}
      <td className="px-4 py-3 font-mono text-xs text-muted-foreground tabular-nums">{formatDate(user.lastActive)}</td>

      {/* Status */}
      <td className="px-4 py-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium">
          <span className={`size-1.5 rounded-full ${isDeactivated ? "bg-red-500" : "bg-emerald-500"}`} />
          <span className={isDeactivated ? "text-red-500" : "text-emerald-600 dark:text-emerald-400"}>
            {isDeactivated ? "Deactivated" : "Active"}
          </span>
        </span>
      </td>

      {/* Actions */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-1">
          <button
            title={user.isPremium ? "Remove premium" : "Grant premium"}
            disabled={isPending}
            onClick={() => run(() => togglePremiumAction(user.id, !user.isPremium))}
            className={`${iconBtn} ${user.isPremium ? "text-orange-500" : "text-muted-foreground/40 hover:text-orange-500"}`}
          >
            <Crown size={15} />
          </button>

          {isDeactivated ? (
            <button
              title="Reactivate"
              disabled={isPending}
              onClick={() => run(() => reactivateUserAction(user.id))}
              className={`${iconBtn} text-muted-foreground hover:text-emerald-500`}
            >
              <UserCheck size={15} />
            </button>
          ) : (
            <button
              title="Deactivate"
              disabled={isPending}
              onClick={() => run(() => deactivateUserAction(user.id))}
              className={`${iconBtn} text-muted-foreground hover:text-yellow-500`}
            >
              <UserX size={15} />
            </button>
          )}

          {confirmDelete ? (
            <div className="flex items-center gap-1.5 pl-1">
              <span className="text-xs text-red-500">Sure?</span>
              <button
                disabled={isPending}
                onClick={() => run(() => deleteUserAction(user.id))}
                className="cursor-pointer text-xs font-semibold text-red-500 transition-colors hover:text-red-600"
              >
                Yes
              </button>
              <button onClick={() => setConfirmDelete(false)} className="cursor-pointer text-xs text-muted-foreground transition-colors hover:text-foreground">No</button>
            </div>
          ) : (
            <button
              title="Delete"
              disabled={isPending || user.role === "ADMIN"}
              onClick={() => setConfirmDelete(true)}
              className={`${iconBtn} text-muted-foreground/40 hover:text-red-500`}
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      </td>
    </tr>
  )
}

export default function UserTable({ initialUsers }: { initialUsers: AdminUser[] }) {
  const [users, setUsers] = useState(initialUsers)
  const [, startTransition] = useTransition()

  function refresh() {
    startTransition(async () => {
      const { getAdminUsersAction } = await import("@/app/actions/admin")
      const fresh = await getAdminUsersAction()
      setUsers(fresh as AdminUser[])
    })
  }

  return (
    <div className="overflow-hidden rounded-xl border border-black/10 bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04),0_18px_40px_-28px_rgba(249,115,22,0.25)] dark:border-white/10">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-black/10 bg-black/3 dark:border-white/10 dark:bg-white/3">
            <tr className="text-left font-mono text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Level / XP</th>
              <th className="px-4 py-3">Exercises</th>
              <th className="px-4 py-3">Last active</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <UserRow key={u.id} user={u} onRefresh={refresh} />
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-sm text-muted-foreground">No users found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
