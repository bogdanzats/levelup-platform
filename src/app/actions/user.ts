"use server"

import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/session"

export async function getUserAction() {
  const session = await getSession()
  if (!session) return null

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: {
      completedExercise: { select: { exerciseId: true } }
    }
  })

  return user
}

export async function completeExerciseAction(exerciseId: string, reward: number) {
  const session = await getSession()
  if (!session) return { success: false, message: "Not authenticated" }

  const userId = session.userId

  try {
    const alreadyDone = await prisma.completedExercise.findUnique({
      where: { userId_exerciseId: { userId, exerciseId } }
    })

    if (alreadyDone) return { success: false, message: "Already rewarded" }

    await prisma.$transaction([
      prisma.completedExercise.create({
        data: { userId, exerciseId }
      }),
      prisma.user.update({
        where: { id: userId },
        data: { xp: { increment: reward } }
      })
    ])

    return { success: true }

  } catch (e) {
    console.error("❌ PRISMA ERROR:", e)
    throw e
  }
}
