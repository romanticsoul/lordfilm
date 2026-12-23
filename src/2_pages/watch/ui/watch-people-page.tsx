import {
  IconArrowLeft,
  IconChevronRight,
  IconMovieOff,
  IconPlayerPlayFilled,
  IconUsers,
} from "@tabler/icons-react"
import { Link } from "@tanstack/react-router"

import {
  type Media,
  MediaAgeBadge,
  MediaPoster,
  MediaRatingBadge,
  TYPE_COLLECTION,
  TYPE_LABEL_PLURAL,
} from "@entities/media"
import { PersonAvatar } from "@entities/person"
import { PAGE_TOP_OFFSET } from "@shared/config/layout"
import { pluralize } from "@shared/lib/pluralize"
import { createPersonSlug } from "@shared/lib/slug"
import { cn } from "@shared/lib/utils"
import { Badge } from "@shared/ui/badge"
import { buttonLinkClass } from "@shared/ui/button-link"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@shared/ui/empty"
import { AppImage } from "@shared/ui/image"
import { PageBreadcrumb, type PageBreadcrumbItem } from "@shared/ui/page-breadcrumb"

import {
  getMediaWatchLabel,
  getWatchPeopleHeading,
  groupMediaCredits,
} from "../model/people"

type WatchPeoplePageProps = {
  media: Media
}

export function WatchPeoplePage({ media }: WatchPeoplePageProps) {
  const groups = groupMediaCredits(media)
  const creditsCount = media.credits?.length ?? 0
  const heading = getWatchPeopleHeading(media)
  const watchLabel = getMediaWatchLabel(media)
  const breadcrumbs: PageBreadcrumbItem[] = [
    { label: "Главная", link: <Link to="/" /> },
    {
      label: TYPE_LABEL_PLURAL[media.type],
      link: (
        <Link to="/$collection" params={{ collection: TYPE_COLLECTION[media.type] }} />
      ),
    },
    {
      label: media.title,
      link: <Link to="/watch/$slug" params={{ slug: media.slug }} />,
      className: "line-clamp-1 max-w-[40vw]",
    },
    { label: "Актёры и создатели" },
  ]

  return (
    <div className="pb-10">
      <section className="relative overflow-hidden bg-black text-white">
        <div className="absolute inset-0">
          <AppImage
            src={media.backdrop}
            alt=""
            imageVariant="backdrop"
            width={1600}
            height={900}
            priority
            sizes="100vw"
            className="absolute inset-0 size-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/85 to-black/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/30" />
        </div>

        <div className={cn("relative container pb-10 sm:pb-12", PAGE_TOP_OFFSET)}>
          <PageBreadcrumb tone="inverse" items={breadcrumbs} />

          <div className="mt-6 grid gap-6 md:grid-cols-[150px_minmax(0,1fr)] md:items-center lg:grid-cols-[170px_minmax(0,1fr)] lg:gap-8">
            <MediaPoster
              src={media.poster}
              alt={`Постер к «${media.title}»`}
              priority
              className="mx-auto w-32 shadow-2xl ring-white/15 sm:w-40 md:mx-0 md:w-full"
            />

            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="secondary"
                  className="gap-1 bg-white/10 text-white backdrop-blur-sm"
                >
                  <IconUsers className="size-3.5" />
                  {creditsCount}{" "}
                  {pluralize(creditsCount, ["участник", "участника", "участников"])}
                </Badge>
                <MediaRatingBadge rating={media.ratingAverage} />
                <MediaAgeBadge age={media.ageRating} />
              </div>

              <h1 className="max-w-4xl font-display text-3xl leading-[1.05] font-black tracking-tight text-balance text-white sm:text-4xl lg:text-5xl">
                {heading}
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-pretty text-white/75 sm:text-base">
                Актёры, режиссёры и вся съёмочная группа. Выберите человека, чтобы открыть
                его фильмографию.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/watch/$slug"
                  params={{ slug: media.slug }}
                  className={buttonLinkClass({ size: "lg", className: "px-5" })}
                >
                  <IconPlayerPlayFilled data-icon="inline-start" />
                  {watchLabel}
                </Link>
                <span className="text-sm text-white/60">
                  {media.year} · {media.genres.slice(0, 3).join(", ")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container flex flex-col gap-10 py-8">
        {groups.length > 1 ? (
          <nav aria-label="Разделы участников" className="flex flex-wrap gap-2">
            {groups.map((group) => (
              <a
                key={group.key}
                href={`#people-${group.key}`}
                className={buttonLinkClass({ variant: "outline", size: "sm" })}
              >
                {group.title}
                <span className="text-muted-foreground">{group.people.length}</span>
              </a>
            ))}
          </nav>
        ) : null}

        {groups.length > 0 ? (
          groups.map((group) => (
            <section key={group.key} id={`people-${group.key}`} className="scroll-mt-24">
              <div className="mb-4 flex items-end justify-between gap-3">
                <h2 className="font-display text-xl font-bold tracking-tight sm:text-2xl">
                  {group.title}
                </h2>
                <span className="text-sm text-muted-foreground">
                  {group.people.length}
                </span>
              </div>

              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {group.people.map((person) => (
                  <li key={person.id}>
                    <Link
                      to="/person/$slug"
                      params={{ slug: createPersonSlug(person.id, person.name) }}
                      className="group flex h-full items-center gap-3 rounded-3xl border bg-card/60 p-3 transition-colors outline-none hover:border-primary/50 hover:bg-card focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <PersonAvatar
                        name={person.name}
                        photo={person.photo}
                        className="size-14 rounded-lg"
                        fallbackClassName="text-base"
                        sizes="56px"
                      />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-sm font-semibold transition-colors group-hover:text-primary">
                          {person.name}
                        </span>
                        {person.enName ? (
                          <span className="truncate text-xs text-muted-foreground">
                            {person.enName}
                          </span>
                        ) : null}
                        <span className="mt-1 truncate text-[11px] leading-tight text-muted-foreground/80">
                          {person.roles.map((role) => role.label).join(" · ")}
                        </span>
                      </span>
                      <IconChevronRight className="size-4 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))
        ) : (
          <Empty className="border border-dashed">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <IconMovieOff />
              </EmptyMedia>
              <EmptyTitle>Список участников пока пуст</EmptyTitle>
              <EmptyDescription>
                Для этого тайтла ещё нет данных об актёрах и съёмочной группе.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Link
                to="/watch/$slug"
                params={{ slug: media.slug }}
                className={buttonLinkClass({})}
              >
                <IconArrowLeft data-icon="inline-start" />
                {watchLabel}
              </Link>
            </EmptyContent>
          </Empty>
        )}

        <div className="flex flex-col gap-4 rounded-3xl border bg-card/50 p-6 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <div className="flex flex-col gap-1.5">
            <h2 className="font-display text-xl font-bold tracking-tight">
              {media.title} ({media.year})
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Вернитесь к описанию, рейтингам, деталям и похожим тайтлам.
            </p>
          </div>
          <Link
            to="/watch/$slug"
            params={{ slug: media.slug }}
            className={buttonLinkClass({ size: "lg", className: "shrink-0" })}
          >
            <IconArrowLeft data-icon="inline-start" />
            {watchLabel}
          </Link>
        </div>
      </div>
    </div>
  )
}
