import { Link, useNavigate } from "@tanstack/react-router"

import {
  buildCollectionFilterSegments,
  type CollectionBreadcrumb,
  facetQueryToSearch,
  getCollectionBySlug,
  type MediaCollection,
  type MediaQueryParams,
  type MediaResponse,
} from "@entities/media"
import { CollectionFilters } from "@features/collection-filters"
import { PAGE_TOP_OFFSET } from "@shared/config/layout"
import { cn } from "@shared/lib/utils"
import { buttonLinkClass } from "@shared/ui/button-link"
import { PageBreadcrumb, type PageBreadcrumbItem } from "@shared/ui/page-breadcrumb"

import { CollectionResults } from "./collection-results"

export type CollectionFacetView = {
  heading: string
  description: string
  breadcrumbs?: CollectionBreadcrumb[]
  related?: Array<{ label: string; slug: string }>
  showFilters?: boolean
  genreLabel?: string
  yearLabel?: string
}

type CollectionPageProps = {
  collection: MediaCollection
  query: MediaQueryParams
  response: MediaResponse
  facet?: CollectionFacetView
}

export function CollectionPage({
  collection,
  query,
  response,
  facet,
}: CollectionPageProps) {
  const navigate = useNavigate()
  const parentCollection = collection.parentSlug
    ? getCollectionBySlug(collection.parentSlug)
    : null
  const breadcrumbs: PageBreadcrumbItem[] = [
    { label: "Главная", link: <Link to="/" /> },
    ...(facet?.breadcrumbs
      ? facet.breadcrumbs.map((item) => ({
          label: item.label,
          link: item.collectionSlug ? (
            <Link to="/$collection" params={{ collection: item.collectionSlug }} />
          ) : item.facetSlug ? (
            <Link
              to="/$collection/$"
              params={{ collection: collection.slug, _splat: item.facetSlug }}
            />
          ) : undefined,
        }))
      : [
          ...(parentCollection
            ? [
                {
                  label: parentCollection.chipTitle,
                  link: (
                    <Link
                      to="/$collection"
                      params={{ collection: parentCollection.slug }}
                    />
                  ),
                },
              ]
            : []),
          { label: collection.chipTitle },
        ]),
  ]

  const heading = facet?.heading ?? collection.title
  const description = facet?.description ?? collection.description
  const showFilters = !facet || facet.showFilters !== false

  function handleQueryChange(
    updates: Partial<Pick<MediaQueryParams, "genre" | "year" | "region" | "sort">>,
  ) {
    const next = { ...query, ...updates }
    if (updates.region !== undefined && updates.region !== null) {
      next.country = null
    }
    const segments = buildCollectionFilterSegments({
      genre: next.genre,
      year: next.year,
      region: next.region,
      country: next.country,
    })
    const search = facetQueryToSearch({ sort: next.sort, page: 1 })

    if (segments.length === 0) {
      void navigate({
        to: "/$collection",
        params: { collection: collection.slug },
        search,
      })
      return
    }
    void navigate({
      to: "/$collection/$",
      params: { collection: collection.slug, _splat: segments.join("/") },
      search,
    })
  }

  function handleReset() {
    void navigate({
      to: "/$collection",
      params: { collection: collection.slug },
      search: {},
    })
  }

  return (
    <div className="pb-10">
      <section className="relative overflow-hidden border-b bg-card/30">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-grid opacity-60"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 right-0 size-96 rounded-full bg-primary/15 blur-3xl"
        />

        <div
          className={cn("relative container flex flex-col gap-4 pb-8", PAGE_TOP_OFFSET)}
        >
          <PageBreadcrumb items={breadcrumbs} />

          <h1 className="max-w-3xl font-display text-3xl leading-[1.05] font-black tracking-tight text-balance sm:text-4xl lg:text-5xl">
            {heading}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-pretty text-muted-foreground">
            {description}
          </p>
        </div>
      </section>

      <div className="container flex flex-col gap-5 pt-6">
        {showFilters ? (
          <CollectionFilters
            query={query}
            showRegion={!collection.filters.countries?.length}
            genreLabel={facet?.genreLabel}
            yearLabel={facet?.yearLabel}
            onQueryChange={handleQueryChange}
            onReset={handleReset}
          />
        ) : null}
      </div>

      <CollectionResults collection={collection} query={query} response={response} />

      {facet?.related?.length ? (
        <nav className="container pt-6" aria-labelledby="related-facets-heading">
          <h2
            id="related-facets-heading"
            className="font-display text-lg font-bold tracking-tight sm:text-xl"
          >
            Другие подборки
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {facet.related.map((item) => (
              <Link
                key={item.slug}
                to="/$collection/$"
                params={{ collection: collection.slug, _splat: item.slug }}
                className={buttonLinkClass({ variant: "outline", size: "sm" })}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
    </div>
  )
}
