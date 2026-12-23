import { IconArrowRight, IconStarFilled } from "@tabler/icons-react"
import { Link } from "@tanstack/react-router"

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

export function WatchInfo({ media }: WatchInfoProps) {
  const facts: Array<{ label: string; value: string | undefined }> = [
    {
      label: "Годы",
      value:
        media.endYear && media.endYear !== media.year
          ? `${media.year} – ${media.endYear}`
          : undefined,
    },
    { label: "Режиссёр", value: media.director },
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
    (fact): fact is { label: string; value: string } =>
      typeof fact.value === "string" && fact.value.length > 0,
  )
  const hasImdb = Boolean(media.ratingImdb)
  const kpVotesLabel = media.votes > 0 ? `${formatVotes(media.votes)} оценок` : undefined
  const imdbVotesLabel =
    media.votesImdb && media.votesImdb > 0
      ? `${formatVotes(media.votesImdb)} оценок`
      : undefined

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
            {visibleFacts.map((fact, index) => (
              <div key={fact.label} className="flex flex-col">
                <div className="flex items-start justify-between gap-4 py-2.5 text-sm">
                  <span className="text-muted-foreground">{fact.label}</span>
                  <span className="text-right font-medium">{fact.value}</span>
                </div>
                {index < visibleFacts.length - 1 ? <Separator /> : null}
              </div>
            ))}
          </CardContent>

          <div className="-mt-6 -mb-6 flex flex-col gap-3 rounded-none border-t bg-muted/40 px-6 py-4">
            <span className="text-sm text-muted-foreground">Рейтинг</span>

            <div className={cn("grid", hasImdb && "grid-cols-2")}>
              <div className={cn("flex min-w-0 flex-col gap-1.5", hasImdb && "pr-4")}>
                <span className="flex items-center gap-1.5 text-sm font-medium">
                  <IconStarFilled
                    className={cn(
                      "size-3.5 shrink-0",
                      getRatingStarClass(media.ratingKp),
                    )}
                  />
                  Кинопоиск
                </span>
                <span className="font-display text-2xl leading-none font-black tracking-tight tabular-nums">
                  {media.ratingKp.toFixed(1)}
                </span>
                {kpVotesLabel ? (
                  <span className="text-xs text-muted-foreground">{kpVotesLabel}</span>
                ) : null}
              </div>

              {media.ratingImdb ? (
                <div className="flex min-w-0 flex-col gap-1.5 border-l border-border pl-4">
                  <span className="flex items-center gap-1.5 text-sm font-medium">
                    <IconStarFilled
                      className={cn(
                        "size-3.5 shrink-0",
                        getRatingStarClass(media.ratingImdb),
                      )}
                    />
                    IMDb
                  </span>
                  <span className="font-display text-2xl leading-none font-black tracking-tight tabular-nums">
                    {media.ratingImdb.toFixed(1)}
                  </span>
                  {imdbVotesLabel ? (
                    <span className="text-xs text-muted-foreground">
                      {imdbVotesLabel}
                    </span>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </Card>
      </aside>
    </div>
  )
}
