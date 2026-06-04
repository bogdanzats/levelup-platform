"use server"

import { requireAdmin } from "@/lib/adminGuard"
import { prisma } from "@/lib/prisma"
import { ExerciseType, Prisma } from "@prisma/client"

// ── User management ──────────────────────────────────────────────

export async function getAdminUsersAction() {
  await requireAdmin()

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      level: true,
      xp: true,
      role: true,
      isPremium: true,
      deactivatedAt: true,
      _count: { select: { completedExercise: true } },
      activities: {
        orderBy: { date: "desc" },
        take: 1,
        select: { date: true },
      },
    },
    orderBy: { xp: "desc" },
  })

  return users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    level: u.level,
    xp: u.xp,
    role: u.role,
    isPremium: u.isPremium,
    deactivatedAt: u.deactivatedAt,
    exerciseCount: u._count.completedExercise,
    lastActive: u.activities[0]?.date ?? null,
  }))
}

export async function deleteUserAction(userId: string) {
  await requireAdmin()
  await prisma.user.delete({ where: { id: userId } })
  return { success: true }
}

export async function deactivateUserAction(userId: string) {
  await requireAdmin()
  await prisma.user.update({
    where: { id: userId },
    data: { deactivatedAt: new Date() },
  })
  return { success: true }
}

export async function reactivateUserAction(userId: string) {
  await requireAdmin()
  await prisma.user.update({
    where: { id: userId },
    data: { deactivatedAt: null },
  })
  return { success: true }
}

export async function renameUserAction(userId: string, name: string) {
  await requireAdmin()
  const trimmed = name.trim()
  if (!trimmed) return { success: false, message: "Name cannot be empty" }
  await prisma.user.update({ where: { id: userId }, data: { name: trimmed } })
  return { success: true }
}

export async function togglePremiumAction(userId: string, isPremium: boolean) {
  await requireAdmin()
  await prisma.user.update({ where: { id: userId }, data: { isPremium } })
  return { success: true }
}

// ── Exercise management ──────────────────────────────────────────

export async function getExercisesAction(lessonSlug?: string) {
  await requireAdmin()
  return prisma.exercise.findMany({
    where: lessonSlug ? { lessonSlug } : undefined,
    orderBy: [{ lessonSlug: "asc" }, { sectionId: "asc" }, { order: "asc" }],
  })
}

export async function createExerciseAction(data: {
  lessonSlug: string
  sectionId: string
  type: ExerciseType
  order: number
  task: string
  hintText: string
  xpReward: number
  content: Record<string, unknown>
}) {
  await requireAdmin()
  const { content, ...rest } = data
  const exercise = await prisma.exercise.create({
    data: { ...rest, content: content as Prisma.InputJsonValue },
  })
  return { success: true, id: exercise.id }
}

export async function updateExerciseAction(
  id: string,
  data: Partial<{
    task: string
    hintText: string
    xpReward: number
    order: number
    content: Record<string, unknown>
    lessonSlug: string
    sectionId: string
    type: ExerciseType
  }>
) {
  await requireAdmin()
  const { content, ...rest } = data
  await prisma.exercise.update({
    where: { id },
    data: content !== undefined ? { ...rest, content: content as Prisma.InputJsonValue } : rest,
  })
  return { success: true }
}

export async function deleteExerciseAction(id: string) {
  await requireAdmin()
  await prisma.exercise.delete({ where: { id } })
  return { success: true }
}

// ── ContentBlock management ──────────────────────────────────────

export async function getContentBlocksAction(lessonSlug?: string) {
  await requireAdmin()
  return prisma.contentBlock.findMany({
    where: lessonSlug ? { lessonSlug } : undefined,
    orderBy: [{ lessonSlug: "asc" }, { sectionId: "asc" }, { order: "asc" }],
  })
}

export async function createContentBlockAction(data: {
  lessonSlug: string
  sectionId: string
  order: number
  title?: string
  body: string
}) {
  await requireAdmin()
  const block = await prisma.contentBlock.create({ data })
  return { success: true, id: block.id }
}

export async function updateContentBlockAction(
  id: string,
  data: Partial<{
    lessonSlug: string
    sectionId: string
    order: number
    title: string | null
    body: string
  }>
) {
  await requireAdmin()
  await prisma.contentBlock.update({ where: { id }, data })
  return { success: true }
}

export async function deleteContentBlockAction(id: string) {
  await requireAdmin()
  await prisma.contentBlock.delete({ where: { id } })
  return { success: true }
}
