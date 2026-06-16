import { Crown } from "lucide-react"

// Gold-tinted premium pill. `iconOnly` renders just the crown (compact contexts);
// the default renders the full labelled badge used on the profile.
export default function PremiumBadge({
  size = 14,
  iconOnly = false,
}: {
  size?: number
  iconOnly?: boolean
}) {
  if (iconOnly) {
    return (
      <span title="Premium member" className="inline-flex items-center text-orange-500">
        <Crown size={size} />
      </span>
    )
  }

  return (
    <span
      title="Premium member"
      className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-linear-to-r from-amber-500/15 to-orange-500/15 px-2.5 py-1 font-mono text-xs font-bold tracking-wide text-amber-600 shadow-[0_4px_14px_-6px_rgba(245,158,11,0.5)] dark:text-amber-300"
    >
      <Crown size={size} className="shrink-0" />
      PREMIUM
    </span>
  )
}
