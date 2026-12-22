import { IconStarFilled } from "@tabler/icons-react"

import { cn } from "@shared/lib/utils"

type MediaRatingBadgeProps = {
  rating: number
  className?: string
}

export function MediaRatingBadge({ rating, className }: MediaRatingBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-1 text-xs font-bold text-white shadow-sm backdrop-blur-sm",
        className,
      )}
    >
      <IconStarFilled className="size-3 text-primary" />
      {rating.toFixed(1)}
    </span>
  )
}
