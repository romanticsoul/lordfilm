import { IconPlayerPlayFilled } from "@tabler/icons-react"
import { Link } from "@tanstack/react-router"

import { cn } from "@shared/lib/utils"
import { AppImage } from "@shared/ui/image"

import type { Media } from "../model/types"

import { MediaAgeBadge } from "./media-age-badge"
import { MediaRatingBadge } from "./media-rating-badge"

const DEFAULT_SIZES =
  "(min-width: 1024px) 20vw, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw"

export type MediaCardProps = {
  media: Media
  rank?: number
  sizes?: string
  priority?: boolean
  className?: string
}

export function MediaCard({
  media,
  rank,
  sizes = DEFAULT_SIZES,
  priority,
  className,
}: MediaCardProps) {
  const titleId = `media-title-${media.id}`
  const genres = media.genres.slice(0, 2).join(", ")
  const meta = [String(media.year), genres].filter(Boolean).join(" · ")

  return (
    <article className={cn("group relative", className)}>
      <Link
        to="/watch/$slug"
        params={{ slug: media.slug }}
        aria-labelledby={titleId}
        className="flex flex-col outline-none"
      >
        <div className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-muted ring-1 ring-foreground/10 transition duration-300 group-hover:ring-primary/60 group-focus-visible:ring-2 group-focus-visible:ring-ring">
          <AppImage
            src={media.poster}
            alt={`Постер к «${media.title}»`}
            width={600}
            height={900}
            priority={priority}
            sizes={sizes}
            className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/0 to-black/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

          <MediaRatingBadge
            rating={media.ratingKp}
            className="absolute top-2.5 left-2.5 z-10"
          />

          {media.ageRating >= 18 ? (
            <MediaAgeBadge
              age={media.ageRating}
              className="absolute top-2.5 right-2.5 z-10"
            />
          ) : null}

          <span className="absolute inset-x-0 bottom-0 z-10 flex translate-y-2 items-center justify-center pb-4 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <span className="flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
              <IconPlayerPlayFilled className="size-5" />
            </span>
          </span>
        </div>

        <div className="mt-3 flex items-start gap-2.5">
          {rank !== undefined ? (
            <span
              aria-label={`Место ${rank} в топе`}
              className="font-display text-2xl leading-none font-black tracking-tighter text-primary tabular-nums"
            >
              {String(rank).padStart(2, "0")}
            </span>
          ) : null}
          <div className="flex min-w-0 flex-col gap-1">
            <h3
              id={titleId}
              className="line-clamp-2 text-sm leading-snug font-semibold transition-colors group-hover:text-primary"
            >
              {media.title}
            </h3>
            <p className="truncate text-xs font-medium text-muted-foreground">{meta}</p>
          </div>
        </div>
      </Link>
    </article>
  )
}
