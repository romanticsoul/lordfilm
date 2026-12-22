import { cn } from "@shared/lib/utils"

import { MEDIA_CHIP_CLASS } from "./media-chip"

type MediaAgeBadgeProps = {
  age: number | null | undefined
  className?: string
}

export function MediaAgeBadge({ age, className }: MediaAgeBadgeProps) {
  if (!age) return null

  return <span className={cn(MEDIA_CHIP_CLASS, className)}>{age}+</span>
}
