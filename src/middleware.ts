import { NextRequest, NextResponse } from "next/server"
import { jwtVerify } from "jose"

const SECRET = new TextEncoder().encode(
  process.env.SESSION_SECRET ?? "fallback-dev-secret-change-in-production"
)

export async function middleware(req: NextRequest) {
  const token = req.cookies.get("session")?.value

  if (!token) {
    return NextResponse.redirect(new URL("/", req.url))
  }

  try {
    await jwtVerify(token, SECRET)
    return NextResponse.next()
  } catch {
    return NextResponse.redirect(new URL("/", req.url))
  }
}

export const config = {
  matcher: ["/admin/:path*"],
}
