import { cn } from "@shared/lib/utils"
import { Badge } from "@shared/ui/badge"

type MediaAgeBadgeProps = {
  age: number | null | undefined
  className?: string
}

export function MediaAgeBadge({ age, className }: MediaAgeBadgeProps) {
  if (!age) return null

  return (
    <Badge
      variant="outline"
      className={cn("bg-background/70 font-semibold backdrop-blur-sm", className)}
    >
      {age}+
    </Badge>
  )
}
