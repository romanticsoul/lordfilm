import { IconCards, IconPlayerPlayFilled, IconTrendingUp } from "@tabler/icons-react"
import { Link } from "@tanstack/react-router"
import { Fragment } from "react"

import {
  createCountryFacetSlug,
  createGenreSlug,
  formatDuration,
  formatEpisodes,
  formatSeasons,
  type Media,
  MediaAgeBadge,
  MediaPoster,
  MediaRatingBadge,
  TYPE_COLLECTION,
  TYPE_LABEL,
  TYPE_LABEL_PLURAL,
} from "@entities/media"
import { PAGE_TOP_OFFSET } from "@shared/config/layout"
import { cn } from "@shared/lib/utils"
import { Badge } from "@shared/ui/badge"
import { ButtonAnchor } from "@shared/ui/button-link"
import { AppImage } from "@shared/ui/image"
import { PageBreadcrumb, type PageBreadcrumbItem } from "@shared/ui/page-breadcrumb"

type WatchDetailsProps = {
  media: Media
  hasSimilar: boolean
}

export function WatchDetails({ media, hasSimilar }: WatchDetailsProps) {
  const seriesMeta = [formatSeasons(media.seasons), formatEpisodes(media.episodes)]
    .filter(Boolean)
    .join(" · ")
  const meta = media.isSeries ? seriesMeta : formatDuration(media.durationMinutes)
  const collectionSlug = TYPE_COLLECTION[media.type]
  const metaLinkClass =
    "underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:text-white focus-visible:underline focus-visible:outline-none"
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
      className: "line-clamp-1 max-w-[55vw] sm:max-w-md",
    },
  ]

  return (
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
          className="absolute inset-0 size-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-black/30" />
      </div>

      <div className={cn("relative container pb-10 sm:pb-14", PAGE_TOP_OFFSET)}>
        <PageBreadcrumb tone="inverse" items={breadcrumbs} />

        <div className="mt-6 grid gap-6 md:mt-10 md:grid-cols-[220px_minmax(0,1fr)] md:items-end lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-10">
          <MediaPoster
            src={media.poster}
            alt={`Постер к «${media.title}»`}
            priority
            className="mx-auto w-44 shadow-2xl ring-white/15 sm:w-52 md:mx-0 md:w-full"
          />

          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="secondary"
                className="bg-white/10 text-white backdrop-blur-sm"
              >
                {TYPE_LABEL[media.type]}
              </Badge>
              {media.top10 ? (
                <Badge className="gap-1">
                  <IconTrendingUp />№ {media.top10} в топе
                </Badge>
              ) : null}
              {media.top250 ? (
                <Badge
                  variant="secondary"
                  className="bg-white/10 text-white backdrop-blur-sm"
                >
                  № {media.top250} в топ-250
                </Badge>
              ) : null}
              <MediaRatingBadge rating={media.ratingKp} />
              <MediaAgeBadge age={media.ageRating} />
            </div>

            <h1 className="max-w-4xl font-display text-3xl leading-[1.02] font-black tracking-tight text-balance text-white sm:text-4xl lg:text-5xl">
              {media.title}{" "}
              <span className="font-bold text-white/45">({media.year})</span>
            </h1>

            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-white/70">
              <Link
                to="/$collection/$facet"
                params={{ collection: collectionSlug, facet: String(media.year) }}
                className={metaLinkClass}
              >
                {media.year}
              </Link>
              {media.countries.length > 0 ? (
                <span>
                  {media.countries.map((country, index) => (
                    <Fragment key={country}>
                      {index > 0 ? ", " : null}
                      <Link
                        to="/$collection/$facet"
                        params={{
                          collection: collectionSlug,
                          facet: createCountryFacetSlug(country),
                        }}
                        className={metaLinkClass}
                      >
                        {country}
                      </Link>
                    </Fragment>
                  ))}
                </span>
              ) : null}
              {meta ? <span>{meta}</span> : null}
              {media.genres.length > 0 ? (
                <span>
                  {media.genres.map((genre, index) => (
                    <Fragment key={genre}>
                      {index > 0 ? ", " : null}
                      <Link
                        to="/$collection/$facet"
                        params={{
                          collection: collectionSlug,
                          facet: createGenreSlug(genre),
                        }}
                        className={metaLinkClass}
                      >
                        {genre}
                      </Link>
                    </Fragment>
                  ))}
                </span>
              ) : null}
            </p>

            <p className="max-w-3xl text-sm leading-relaxed text-pretty text-white/80 sm:text-base">
              {media.shortDescription}
            </p>

            <div className="mt-1 flex flex-wrap items-center gap-3">
              <ButtonAnchor href="#player" size="lg" className="px-5">
                <IconPlayerPlayFilled data-icon="inline-start" />
                Смотреть
              </ButtonAnchor>
              {hasSimilar ? (
                <ButtonAnchor href="#similar" size="lg" variant="secondary">
                  <IconCards data-icon="inline-start" />
                  Похожие
                </ButtonAnchor>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
