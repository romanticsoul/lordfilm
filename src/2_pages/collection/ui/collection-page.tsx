import { Link, useNavigate } from "@tanstack/react-router"

import {
  facetQueryToSearch,
  getCollectionBySlug,
  type MediaCollection,
  type MediaQueryParams,
  type MediaResponse,
  queryToMediaSearch,
} from "@entities/media"
import { CollectionFilters } from "@features/collection-filters"
import { PAGE_TOP_OFFSET } from "@shared/config/layout"
import { cn } from "@shared/lib/utils"
import { buttonLinkClass } from "@shared/ui/button-link"
import { PageBreadcrumb, type PageBreadcrumbItem } from "@shared/ui/page-breadcrumb"

import { CollectionChips } from "./collection-chips"
import { CollectionResults } from "./collection-results"

export type CollectionFacetView = {
  heading: string
  description: string
  breadcrumbLabel: string
  related?: Array<{ label: string; facet: string }>
  genreSlug?: string
  genreLabel?: string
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
  const breadcrumbs: PageBreadcrumbItem[] = facet
    ? [
        { label: "Главная", link: <Link to="/" /> },
        {
          label: collection.chipTitle,
          link: <Link to="/$collection" params={{ collection: collection.slug }} />,
        },
        { label: facet.breadcrumbLabel },
      ]
    : [
        { label: "Главная", link: <Link to="/" /> },
        parentCollection
          ? {
              label: parentCollection.chipTitle,
              link: (
                <Link to="/$collection" params={{ collection: parentCollection.slug }} />
              ),
            }
          : null,
        { label: collection.chipTitle },
      ].filter((item): item is PageBreadcrumbItem => item !== null)

  const heading = facet?.heading ?? collection.title
  const description = facet?.description ?? collection.description
  const showFilters = !facet || Boolean(facet.genreSlug)

  function handleGenreChange(genre: string | null) {
    if (!facet?.genreSlug) return
    if (!genre) {
      void navigate({
        to: "/$collection",
        params: { collection: collection.slug },
        search: queryToMediaSearch({ ...query, genre: null, page: 1 }),
      })
      return
    }
    void navigate({
      to: "/$collection/$facet",
      params: { collection: collection.slug, facet: genre },
      search: facetQueryToSearch({
        year: query.year,
        region: query.region,
        sort: query.sort,
        page: 1,
      }),
    })
  }

  function handleFacetReset() {
    if (!facet?.genreSlug) return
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
        <CollectionChips
          collection={collection}
          activeSlug={facet ? null : collection.slug}
        />
        {showFilters ? (
          <CollectionFilters
            query={query}
            showRegion={!collection.filters.countries?.length}
            genreValue={facet?.genreSlug}
            genreLabel={facet?.genreLabel}
            onGenreChange={facet?.genreSlug ? handleGenreChange : undefined}
            onReset={facet?.genreSlug ? handleFacetReset : undefined}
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
                key={item.facet}
                to="/$collection/$facet"
                params={{ collection: collection.slug, facet: item.facet }}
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
