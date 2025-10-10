import { User } from "lucide-react"

interface UserBadgeProps {
  username: string
}

export function UserBadge({ username }: UserBadgeProps) {
  return (
    <div className="flex items-center bg-[#e0f0e9] text-[#0e5c36] px-3 py-1.5 rounded-full">
      <User className="h-4 w-4 mr-2" />
      <span className="font-medium">{username}</span>
    </div>
  )
}
