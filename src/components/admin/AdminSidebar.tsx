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
    <aside className="flex min-h-screen w-56 shrink-0 flex-col border-r border-black/10 bg-card dark:border-white/10">
      <div className="px-6 py-5">
        <p className="font-mono text-xs text-orange-500">{"// admin"}</p>
        <span className="text-lg font-bold tracking-tight text-foreground">Control panel</span>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
                active
                  ? "border border-orange-500/20 bg-orange-500/10 text-orange-600 dark:text-orange-400"
                  : "border border-transparent text-muted-foreground hover:bg-black/5 hover:text-foreground dark:hover:bg-white/5"
              }`}
            >
              <Icon size={16} className={active ? "text-orange-500" : ""} />
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="px-3 py-4">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-all duration-200 hover:bg-black/5 hover:text-foreground dark:hover:bg-white/5"
        >
          <ArrowLeft size={16} />
          Back to site
        </Link>
      </div>
    </aside>
  )
}
