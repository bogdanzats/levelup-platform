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
    <tr className={`border-b border-border text-sm ${isDeactivated ? "opacity-50" : ""}`}>
      {/* Name */}
      <td className="py-3 px-4">
        <div className="flex items-center gap-2">
          {editing ? (
            <div className="flex items-center gap-1">
              <input
                autoFocus
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleRename(); if (e.key === "Escape") setEditing(false) }}
                className="border border-border rounded px-2 py-0.5 text-sm w-32 bg-background text-foreground"
              />
              <button onClick={handleRename} className="text-green-500 hover:text-green-600 cursor-pointer"><Check size={14} /></button>
              <button onClick={() => setEditing(false)} className="text-muted-foreground hover:text-foreground cursor-pointer"><X size={14} /></button>
            </div>
          ) : (
            <>
              <span className="font-medium text-foreground">{user.name}</span>
              {user.isPremium && <Crown size={14} className="text-orange-500" />}
              <button onClick={() => setEditing(true)} className="text-muted-foreground/40 hover:text-muted-foreground ml-1 cursor-pointer"><Pencil size={12} /></button>
            </>
          )}
        </div>
        <div className="text-xs text-muted-foreground">{user.email}</div>
      </td>

      {/* Level / XP */}
      <td className="py-3 px-4 text-foreground">
        Lvl {user.level} <span className="text-xs text-muted-foreground">/ {user.xp} XP</span>
      </td>

      {/* Exercises */}
      <td className="py-3 px-4 text-foreground">{user.exerciseCount}</td>

      {/* Last active */}
      <td className="py-3 px-4 text-muted-foreground text-xs">{formatDate(user.lastActive)}</td>

      {/* Status */}
      <td className="py-3 px-4">
        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
          isDeactivated ? "bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400" : "bg-green-100 text-green-600 dark:bg-green-950 dark:text-green-400"
        }`}>
          {isDeactivated ? "Deactivated" : "Active"}
        </span>
      </td>

      {/* Actions */}
      <td className="py-3 px-4">
        <div className="flex items-center gap-2">
          <button
            title={user.isPremium ? "Remove premium" : "Grant premium"}
            disabled={isPending}
            onClick={() => run(() => togglePremiumAction(user.id, !user.isPremium))}
            className={`p-1.5 rounded transition-colors ${
              user.isPremium ? "text-orange-500 hover:text-orange-600" : "text-muted-foreground/40 hover:text-orange-500"
            }`}
          >
            <Crown size={15} />
          </button>

          {isDeactivated ? (
            <button
              title="Reactivate"
              disabled={isPending}
              onClick={() => run(() => reactivateUserAction(user.id))}
              className="p-1.5 rounded text-muted-foreground hover:text-green-500 transition-colors"
            >
              <UserCheck size={15} />
            </button>
          ) : (
            <button
              title="Deactivate"
              disabled={isPending}
              onClick={() => run(() => deactivateUserAction(user.id))}
              className="p-1.5 rounded text-muted-foreground hover:text-yellow-500 transition-colors"
            >
              <UserX size={15} />
            </button>
          )}

          {confirmDelete ? (
            <div className="flex items-center gap-1">
              <span className="text-xs text-red-500">Sure?</span>
              <button
                disabled={isPending}
                onClick={() => run(() => deleteUserAction(user.id))}
                className="text-red-500 hover:text-red-600 text-xs font-semibold"
              >
                Yes
              </button>
              <button onClick={() => setConfirmDelete(false)} className="text-muted-foreground hover:text-foreground text-xs cursor-pointer">No</button>
            </div>
          ) : (
            <button
              title="Delete"
              disabled={isPending || user.role === "ADMIN"}
              onClick={() => setConfirmDelete(true)}
              className="p-1.5 rounded text-muted-foreground/40 hover:text-red-500 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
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
    <div className="bg-card rounded-xl shadow-sm border border-border overflow-hidden">
      <table className="w-full">
        <thead className="bg-muted border-b border-border">
          <tr className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            <th className="py-3 px-4">User</th>
            <th className="py-3 px-4">Level / XP</th>
            <th className="py-3 px-4">Exercises</th>
            <th className="py-3 px-4">Last active</th>
            <th className="py-3 px-4">Status</th>
            <th className="py-3 px-4">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <UserRow key={u.id} user={u} onRefresh={refresh} />
          ))}
          {users.length === 0 && (
            <tr>
              <td colSpan={6} className="py-10 text-center text-muted-foreground text-sm">No users found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
