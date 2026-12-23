import { createFileRoute, notFound, redirect } from "@tanstack/react-router"

import {
  buildFacetMediaParams,
  buildFacetSeo,
  buildRelatedFacets,
  createCollectionJsonLd,
  FACET_MIN_INDEX_TITLES,
  facetQueryToSearch,
  facetSearchToQuery,
  getCatalogFacetNames,
  getCollectionBySlug,
  getMedia,
  type MediaQueryParams,
  resolveCollectionFacetPath,
  validateFacetSearch,
} from "@entities/media"
import { CollectionPage, CollectionPageSkeleton } from "@pages/collection"
import { SITE_URL } from "@shared/config/site"
import { buildSeoHead } from "@shared/lib/seo-head"

export const Route = createFileRoute("/$collection/$")({
  validateSearch: validateFacetSearch,
  loaderDeps: ({ search }) => facetSearchToQuery(search),
  loader: async ({ params, deps }) => {
    const collection = getCollectionBySlug(params.collection)
    if (!collection) throw notFound()

    const rawSplat = params["_splat"] ?? ""
    const rawSegments = rawSplat.split("/").filter(Boolean)
    const names = await getCatalogFacetNames()
    const resolved = resolveCollectionFacetPath(rawSegments, names)
    if (!resolved) throw notFound()

    const canonicalSplat = resolved.segments.join("/")
    if (rawSplat !== canonicalSplat) {
      throw redirect({
        to: "/$collection/$",
        params: { collection: collection.slug, _splat: canonicalSplat },
        search: facetQueryToSearch(deps),
        statusCode: 301,
      })
    }

    const response = await getMedia(buildFacetMediaParams(collection, resolved, deps))
    if (response.totalPages > 0 && deps.page > response.totalPages) {
      throw redirect({
        to: "/$collection/$",
        params: { collection: collection.slug, _splat: canonicalSplat },
        search: facetQueryToSearch({ ...deps, page: response.totalPages }),
        statusCode: 302,
      })
    }

    const seo = buildFacetSeo(
      collection,
      resolved,
      response.totalCount,
      response.page,
      response.items[0]?.title,
    )
    const related = buildRelatedFacets(resolved, names)
    const noindex =
      response.totalCount < FACET_MIN_INDEX_TITLES || deps.sort !== "default"
    return { collection, resolved, response, seo, related, noindex }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}

    const { collection, resolved, response, seo, noindex } = loaderData
    const parent = collection.parentSlug
      ? getCollectionBySlug(collection.parentSlug)
      : null
    const breadcrumbs = [
      { name: "Главная", url: `${SITE_URL}/` },
      ...(parent ? [{ name: parent.chipTitle, url: `${SITE_URL}/${parent.slug}` }] : []),
      { name: collection.chipTitle, url: `${SITE_URL}/${collection.slug}` },
      {
        name: seo.breadcrumbLabel,
        url: `${SITE_URL}/${collection.slug}/${resolved.segments.join("/")}`,
      },
    ]
    const jsonLd = createCollectionJsonLd({
      name: seo.heading,
      description: seo.description,
      path: seo.canonicalPath,
      items: response.items,
      breadcrumbs,
    })

    return {
      ...buildSeoHead({
        title: seo.title,
        description: seo.description,
        path: seo.canonicalPath,
        robots: noindex ? "noindex, follow" : undefined,
      }),
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        },
      ],
    }
  },
  pendingComponent: CollectionPageSkeleton,
  component: FacetRoute,
})

function FacetRoute() {
  const search = Route.useSearch()
  const facetQuery = facetSearchToQuery(search)
  const { collection, resolved, response, seo, related } = Route.useLoaderData()
  const query: MediaQueryParams = {
    q: "",
    genre: resolved.filters.genre,
    year: resolved.filters.year,
    region: resolved.filters.region,
    country: resolved.filters.country,
    sort: facetQuery.sort,
    page: response.page,
  }

  return (
    <CollectionPage
      collection={collection}
      query={query}
      response={response}
      facet={{
        heading: seo.heading,
        description: seo.description,
        breadcrumbLabel: seo.breadcrumbLabel,
        related,
        showFilters: true,
        genreLabel: resolved.genreName ?? undefined,
        yearLabel: resolved.yearFilter?.fallbackLabel ?? undefined,
      }}
    />
  )
}
