import { create } from 'zustand'

interface UserState {
  id: string | null
  xp: number
  level: number
  completedIds: string[]
  isLoaded: boolean
  name: string | null
  email: string | null
  isPremium: boolean
  role: "USER" | "ADMIN"
  setLoaded: (val: boolean) => void
  addCompletedId: (id: string) => void
  setUser: (data: { id: string; xp: number; name: string | null; email: string | null; isPremium: boolean; role: "USER" | "ADMIN"; completedIds?: string[] }) => void
  addXp: (amount: number) => void
  logout: () => void
}

export const useUserStore = create<UserState>((set) => ({
  id: null,
  xp: 0,
  level: 1,
  completedIds: [],
  isLoaded: false,
  name: null,
  email: null,
  isPremium: false,
  role: "USER" as const,

  setLoaded: (val) => set({ isLoaded: val }),

  addCompletedId: (id) => set((state) => ({
    completedIds: [...state.completedIds, id]
  })),

  setUser: (data) => set({
    id: data.id,
    xp: data.xp,
    level: Math.floor(data.xp / 100) + 1,
    name: data.name,
    email: data.email,
    isPremium: data.isPremium,
    role: data.role,
    completedIds: data.completedIds ?? [],
    isLoaded: true,
  }),

  addXp: (amount) => set((state) => {
    const newXp = state.xp + amount
    const newLevel = Math.floor(newXp / 100) + 1
    return { xp: newXp, level: newLevel }
  }),

  logout: () => set({
    id: null,
    xp: 0,
    level: 1,
    completedIds: [],
    isLoaded: false,
    name: null,
    email: null,
    isPremium: false,
    role: "USER" as const,
  }),
}))
