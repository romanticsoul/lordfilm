import { IconStarFilled } from "@tabler/icons-react"

import { cn } from "@shared/lib/utils"

import { MEDIA_CHIP_CLASS } from "./media-chip"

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
    <span className={cn(MEDIA_CHIP_CLASS, className)}>
      <IconStarFilled className={cn("size-3", starColor)} />
      {formattedRating}
    </span>
  )
}
