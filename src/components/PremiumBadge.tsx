import { Crown } from "lucide-react"

export default function PremiumBadge({ size = 14 }: { size?: number }) {
  return (
    <span title="Premium Member" className="inline-flex items-center text-orange-500">
      <Crown size={size} />
    </span>
  )
}
