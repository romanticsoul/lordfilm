import { IconStarFilled } from "@tabler/icons-react"

import { cn } from "@shared/lib/utils"
import { Badge } from "@shared/ui/badge"

type MediaRatingBadgeProps = {
  rating: number
  className?: string
}

export function MediaRatingBadge({ rating, className }: MediaRatingBadgeProps) {
  return (
    <Badge
      className={cn(
        "gap-1 bg-primary px-2 font-semibold text-primary-foreground shadow-sm",
        className,
      )}
    >
      <IconStarFilled />
      {rating.toFixed(1)}
    </Badge>
  )
}
