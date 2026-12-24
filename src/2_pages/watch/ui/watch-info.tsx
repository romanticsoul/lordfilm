import { IconArrowRight, IconStarFilled } from "@tabler/icons-react"
import { Link } from "@tanstack/react-router"
import { Fragment, type ReactNode } from "react"

import {
  formatDuration,
  formatEpisodes,
  formatSeasons,
  formatVotes,
  getRatingStarClass,
  type Media,
  type MediaType,
  STATUS_LABEL,
} from "@entities/media"
import { PersonAvatar } from "@entities/person"
import { createPersonSlug } from "@shared/lib/slug"
import { cn } from "@shared/lib/utils"
import { buttonLinkClass } from "@shared/ui/button-link"
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/card"
import { Separator } from "@shared/ui/separator"

const ABOUT_TITLE: Record<MediaType, string> = {
  movie: "О фильме",
  "tv-series": "О сериале",
  cartoon: "О мультфильме",
  "animated-series": "О мультсериале",
  anime: "Об аниме",
}

type WatchInfoProps = {
  media: Media
}

function WatchRatingRow({
  label,
  rating,
  votes,
}: {
  label: string
  rating?: number
  votes?: number
}) {
  const hasRating = typeof rating === "number" && rating > 0
  const hasVotes = typeof votes === "number" && votes > 0

  return (
    <div className="flex items-center justify-between gap-4 py-2.5 text-sm">
      <span className="text-muted-foreground">{label}</span>
      {hasRating ? (
        <span className="flex items-center gap-1.5 font-medium whitespace-nowrap tabular-nums">
          <IconStarFilled
            className={cn("size-3.5 shrink-0", getRatingStarClass(rating))}
          />
          {rating.toFixed(1)}
          {hasVotes ? (
            <span className="text-xs font-normal text-muted-foreground">
              ({formatVotes(votes)})
            </span>
          ) : null}
        </span>
      ) : (
        <span className="font-medium text-muted-foreground">—</span>
      )}
    </div>
  )
}

export function WatchInfo({ media }: WatchInfoProps) {
  const directors = (media.credits ?? []).filter((person) =>
    person.roles.some((role) => role.key === "director"),
  )

  const facts: Array<{ label: string; value: string | ReactNode | undefined }> = [
    {
      label: "Годы",
      value:
        media.endYear && media.endYear !== media.year
          ? `${media.year} – ${media.endYear}`
          : undefined,
    },
    {
      label: "Режиссёр",
      value:
        directors.length > 0 ? (
          <>
            {directors.map((person, index) => (
              <Fragment key={person.id}>
                {index > 0 ? ", " : null}
                <Link
                  to="/person/$slug"
                  params={{ slug: createPersonSlug(person.id, person.name) }}
                  className="underline-offset-4 transition-colors outline-none hover:text-primary hover:underline focus-visible:text-primary focus-visible:underline"
                >
                  {person.name}
                </Link>
              </Fragment>
            ))}
          </>
        ) : (
          media.director
        ),
    },
    { label: "Студия", value: media.studio },
    {
      label: media.isSeries ? "Сезоны" : "Длительность",
      value: media.isSeries
        ? formatSeasons(media.seasons)
        : formatDuration(media.durationMinutes),
    },
    {
      label: "Серии",
      value: media.isSeries ? formatEpisodes(media.episodes) : undefined,
    },
    { label: "Статус", value: STATUS_LABEL[media.status] },
  ]

  const visibleFacts = facts.filter(
    (fact): fact is { label: string; value: string | ReactNode } =>
      typeof fact.value === "string"
        ? fact.value.length > 0
        : fact.value !== undefined && fact.value !== null && fact.value !== false,
  )

  return (
    <div className="container grid gap-8 py-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
      <div className="flex flex-col gap-8">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight">
            {ABOUT_TITLE[media.type]}
          </h2>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-pretty text-muted-foreground">
            {media.description}
          </p>
        </div>

        {media.cast?.length ? (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-bold tracking-tight">В ролях</h2>
              <Link
                to="/watch/$slug/people"
                params={{ slug: media.slug }}
                className={buttonLinkClass({ variant: "outline", size: "sm" })}
                aria-label={`Показать всех актёров и создателей: ${media.title}`}
              >
                Показать ещё
                <IconArrowRight data-icon="inline-end" />
              </Link>
            </div>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {media.cast.slice(0, 8).map((person) => (
                <li key={person.id}>
                  <Link
                    to="/person/$slug"
                    params={{ slug: createPersonSlug(person.id, person.name) }}
                    className="group flex items-center gap-3 rounded-2xl border bg-card/50 p-2.5 transition-colors outline-none hover:border-primary/50 hover:bg-card focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <PersonAvatar
                      name={person.name}
                      photo={person.photo}
                      className="size-10 rounded-md"
                      sizes="40px"
                    />
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-medium transition-colors group-hover:text-primary">
                        {person.name}
                      </span>
                      {person.roles.length > 0 ? (
                        <span className="truncate text-xs text-muted-foreground">
                          {person.roles.map((role) => role.label).join(" · ")}
                        </span>
                      ) : null}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      <aside>
        <Card className="sticky top-20">
          <CardHeader>
            <CardTitle className="font-display text-base font-bold">Детали</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col">
            {visibleFacts.map((fact) => (
              <div key={fact.label} className="flex flex-col">
                <div className="flex items-start justify-between gap-4 py-2.5 text-sm">
                  <span className="text-muted-foreground">{fact.label}</span>
                  <span className="text-right font-medium">{fact.value}</span>
                </div>
                <Separator />
              </div>
            ))}

            <WatchRatingRow
              label="Кинопоиск"
              rating={media.ratingKp}
              votes={media.votes}
            />
            <Separator />
            <WatchRatingRow
              label="IMDb"
              rating={media.ratingImdb}
              votes={media.votesImdb}
            />
          </CardContent>
        </Card>
      </aside>
    </div>
  )
}
