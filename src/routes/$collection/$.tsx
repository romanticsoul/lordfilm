import { createFileRoute, notFound, redirect } from "@tanstack/react-router"

import {
  buildCollectionBreadcrumbs,
  buildFacetMediaParams,
  buildFacetSeo,
  buildRelatedFacets,
  checkFacetIndexability,
  createCollectionJsonLd,
  FACET_MIN_INDEX_TITLES,
  facetQueryToSearch,
  facetSearchToQuery,
  getCatalogFacetNames,
  getCollectionBySlug,
  getMedia,
  isServiceFacetGenre,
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

    const candidates = buildRelatedFacets(collection, resolved, names)
    const [response, indexability] = await Promise.all([
      getMedia(buildFacetMediaParams(collection, resolved, deps)),
      checkFacetIndexability(
        collection.slug,
        candidates.map((item) => item.slug),
      ),
    ])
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
    const related = candidates.filter((_, index) => indexability[index])
    const breadcrumbs = buildCollectionBreadcrumbs(collection, resolved)
    const noindex =
      response.totalCount < FACET_MIN_INDEX_TITLES ||
      deps.sort !== "default" ||
      isServiceFacetGenre(resolved.genreName)
    return { collection, resolved, response, seo, related, breadcrumbs, noindex }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}

    const { collection, response, seo, noindex, breadcrumbs } = loaderData
    const canonicalUrl = `${SITE_URL}${seo.canonicalPath}`
    const jsonLdBreadcrumbs = [
      { name: "Главная", url: `${SITE_URL}/` },
      ...breadcrumbs.map((item, index) => {
        const isLast = index === breadcrumbs.length - 1
        const url = isLast
          ? canonicalUrl
          : item.collectionSlug
            ? `${SITE_URL}/${item.collectionSlug}`
            : `${SITE_URL}/${collection.slug}/${item.facetSlug ?? ""}`
        return { name: item.label, url }
      }),
    ]
    const jsonLd = createCollectionJsonLd({
      name: seo.heading,
      description: seo.description,
      path: seo.canonicalPath,
      items: response.items,
      breadcrumbs: jsonLdBreadcrumbs,
      positionOffset: (response.page - 1) * response.limit,
    })
    const image = response.items[0]?.poster

    return {
      ...buildSeoHead({
        title: seo.title,
        description: seo.description,
        path: seo.canonicalPath,
        robots: noindex ? "noindex, follow" : undefined,
        image,
        imageAlt: response.items[0] ? `Постер «${response.items[0].title}»` : undefined,
        imageWidth: image ? 600 : undefined,
        imageHeight: image ? 900 : undefined,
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
  const { collection, resolved, response, seo, related, breadcrumbs } =
    Route.useLoaderData()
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
        breadcrumbs,
        related,
        showFilters: true,
        genreLabel: resolved.genreName ?? undefined,
        yearLabel: resolved.yearFilter?.fallbackLabel ?? undefined,
      }}
    />
  )
}
