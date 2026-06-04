"use server"

import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { createSession, deleteSession } from "@/lib/session"

export async function registerAction(data: {
  email: string
  name: string
  password: string
  confirmPassword: string
}) {
  const email = data.email.trim().toLowerCase()
  const name = data.name.trim()
  const { password, confirmPassword } = data

  if (!email || !name || !password) {
    return { success: false, message: "All fields are required" }
  }
  if (!/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(email)) {
    return { success: false, message: "Invalid email address" }
  }
  if (password !== confirmPassword) {
    return { success: false, message: "Passwords do not match" }
  }
  if (password.length < 6) {
    return { success: false, message: "Password must be at least 6 characters" }
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return { success: false, message: "Email already in use" }
  }

  const hashed = await bcrypt.hash(password, 10)
  const user = await prisma.user.create({
    data: { email, name, password: hashed },
  })

  await createSession(user.id)
  return { success: true }
}

export async function loginAction(data: { email: string; password: string }) {
  const email = data.email.trim().toLowerCase()
  const { password } = data

  if (!email || !password) {
    return { success: false, message: "All fields are required" }
  }
  if (!/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(email)) {
    return { success: false, message: "Invalid email address" }
  }

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) {
    return { success: false, message: "Email or password is not correct" }
  }

  const valid = await bcrypt.compare(password, user.password)
  if (!valid) {
    return { success: false, message: "Email or password is not correct" }
  }

  if (user.deactivatedAt !== null) {
    return { success: false, message: "This account has been deactivated. Contact support." }
  }

  await createSession(user.id)
  return { success: true }
}

export async function logoutAction() {
  await deleteSession()
}
