import { IconStarFilled } from "@tabler/icons-react"
import { Link } from "@tanstack/react-router"

import { AppImage } from "@shared/ui/image"

import type { PersonFilmographyItem } from "../model/types"

type PersonFilmographyCardProps = {
  item: PersonFilmographyItem
  typeLabel?: string
  priority?: boolean
}

export function PersonFilmographyCard({
  item,
  typeLabel,
  priority = false,
}: PersonFilmographyCardProps) {
  const meta = [String(item.year), typeLabel].filter(Boolean).join(" · ")
  const titleId = `filmography-title-${item.id}`

  return (
    <article className="group relative">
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
            loading={priority ? undefined : "lazy"}
            sizes="(min-width: 1024px) 20vw, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
          <span className="absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-1 text-xs font-bold text-white backdrop-blur-sm">
            <IconStarFilled className="size-3 text-primary" />
            {item.ratingKp.toFixed(1)}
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
          {item.roles.length > 0 ? (
            <div className="flex flex-wrap gap-1">
              {item.roles.map((role) => (
                <span
                  key={role.key}
                  className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground"
                >
                  {role.label}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </Link>
    </article>
  )
}
