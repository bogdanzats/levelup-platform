import { getSession } from "./session"
import { prisma } from "./prisma"

export async function requireAdmin() {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { role: true, deactivatedAt: true },
  })

  if (!user || user.role !== "ADMIN" || user.deactivatedAt !== null) {
    throw new Error("Forbidden")
  }

  return session.userId
}
