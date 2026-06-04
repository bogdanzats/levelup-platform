"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Users, BookOpen, FileText, ArrowLeft } from "lucide-react"

const links = [
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/exercises", label: "Exercises", icon: BookOpen },
  { href: "/admin/content-blocks", label: "Content Blocks", icon: FileText },
]

export default function AdminSidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-56 shrink-0 bg-card border-r border-border min-h-screen flex flex-col">
      <div className="px-6 py-5 border-b border-border">
        <span className="text-foreground font-bold text-lg tracking-tight">Admin Panel</span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? "bg-orange-500 text-white"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="px-3 py-4 border-t border-border">
        <Link
          href="/"
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          <ArrowLeft size={16} />
          Back to site
        </Link>
      </div>
    </aside>
  )
}
