import { IconStarFilled } from "@tabler/icons-react"

import { cn } from "@shared/lib/utils"

type MediaRatingBadgeProps = {
  rating: number
  className?: string
}

function getStarColor(displayRating: number) {
  if (displayRating >= 8) return "text-yellow-400"
  if (displayRating <= 6) return "text-zinc-400"
  return "text-primary"
}

export function MediaRatingBadge({ rating, className }: MediaRatingBadgeProps) {
  const formattedRating = rating.toFixed(1)
  const starColor = getStarColor(Number(formattedRating))

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-1 text-xs font-bold text-white shadow-sm backdrop-blur-sm",
        className,
      )}
    >
      <IconStarFilled className={cn("size-3", starColor)} />
      {formattedRating}
    </span>
  )
}
