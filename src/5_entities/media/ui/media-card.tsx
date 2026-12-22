import { IconPlayerPlayFilled } from "@tabler/icons-react"
import { Link } from "@tanstack/react-router"

import { cn } from "@shared/lib/utils"
import { AppImage } from "@shared/ui/image"

import type { MediaType } from "../model/types"

import { TYPE_LABEL } from "../model/constants"
import { MediaAgeBadge } from "./media-age-badge"
import { MediaRatingBadge } from "./media-rating-badge"

const DEFAULT_SIZES =
  "(min-width: 1024px) 20vw, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw"

export type MediaCardRole = {
  key: string
  label: string
}

export type MediaCardItem = {
  id: number
  slug: string
  title: string
  year: number
  type: MediaType
  ratingKp: number
  poster: string
  genres: string[]
  ageRating?: number | null
  roles?: ReadonlyArray<MediaCardRole>
}

export type MediaCardProps = {
  item: MediaCardItem
  rank?: number
  sizes?: string
  priority?: boolean
  className?: string
}

export function MediaCard({
  item,
  rank,
  sizes = DEFAULT_SIZES,
  priority,
  className,
}: MediaCardProps) {
  const titleId = `media-title-${item.id}`
  const genres = item.genres.slice(0, 2).join(", ")
  const meta = [String(item.year), genres || TYPE_LABEL[item.type]]
    .filter(Boolean)
    .join(" · ")
  const primaryRole = item.roles?.find((role) => role.key !== "actor")
  const ageRating = item.ageRating
  const showAgeBadge = ageRating !== null && ageRating !== undefined && ageRating >= 18

  return (
    <article className={cn("group relative", className)}>
      <Link
        to="/watch/$slug"
        params={{ slug: item.slug }}
        aria-labelledby={titleId}
        className="flex flex-col outline-none"
      >
        <div className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-muted ring-1 ring-foreground/10 transition duration-300 group-hover:ring-primary/60 group-focus-visible:ring-2 group-focus-visible:ring-ring">
          <AppImage
            src={item.poster}
            alt={`Постер к «${item.title}»`}
            imageVariant="poster"
            width={600}
            height={900}
            priority={priority}
            sizes={sizes}
            className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/0 to-black/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

          <MediaRatingBadge
            rating={item.ratingKp}
            className="absolute top-2.5 left-2.5 z-10"
          />

          {primaryRole || showAgeBadge ? (
            <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1">
              {primaryRole ? (
                <span className="inline-flex h-5 items-center rounded-full bg-black/75 px-2 text-[11px] font-semibold text-white backdrop-blur-sm">
                  {primaryRole.label}
                </span>
              ) : null}
              {showAgeBadge ? <MediaAgeBadge age={ageRating} /> : null}
            </div>
          ) : null}

          {rank !== undefined ? (
            <span
              aria-hidden
              className="absolute bottom-2 left-3 z-10 font-display text-6xl leading-none font-black text-transparent select-none [-webkit-text-stroke:2px_var(--primary)]"
            >
              {rank}
            </span>
          ) : null}

          <span className="absolute inset-x-0 bottom-0 z-10 flex translate-y-2 items-center justify-center pb-4 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <span className="flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
              <IconPlayerPlayFilled className="size-5" />
            </span>
          </span>
        </div>

        <div className="mt-3 flex flex-col gap-1.5">
          <h3
            id={titleId}
            className="line-clamp-2 text-sm leading-snug font-semibold transition-colors group-hover:text-primary"
          >
            {item.title}
          </h3>
          <p className="truncate text-xs font-medium text-muted-foreground">{meta}</p>
        </div>
      </Link>
    </article>
  )
}
