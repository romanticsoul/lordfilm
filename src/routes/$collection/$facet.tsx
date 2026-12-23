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
  resolveMediaFacet,
  validateFacetSearch,
} from "@entities/media"
import { CollectionPage, CollectionPageSkeleton } from "@pages/collection"
import { SITE_URL } from "@shared/config/site"
import { buildSeoHead } from "@shared/lib/seo-head"

export const Route = createFileRoute("/$collection/$facet")({
  validateSearch: validateFacetSearch,
  loaderDeps: ({ search }) => facetSearchToQuery(search),
  loader: async ({ params, deps }) => {
    const collection = getCollectionBySlug(params.collection)
    if (!collection || collection.parentSlug !== null) throw notFound()

    const names = await getCatalogFacetNames()
    const facet = resolveMediaFacet(params.facet, names)
    if (!facet) throw notFound()

    if (facet.slug !== params.facet) {
      throw redirect({
        to: "/$collection/$facet",
        params: { collection: collection.slug, facet: facet.slug },
        search: facetQueryToSearch(deps),
        statusCode: 301,
      })
    }

    const response = await getMedia(buildFacetMediaParams(collection, facet, deps))
    if (response.totalPages > 0 && deps.page > response.totalPages) {
      throw redirect({
        to: "/$collection/$facet",
        params: { collection: collection.slug, facet: facet.slug },
        search: facetQueryToSearch({ ...deps, page: response.totalPages }),
        statusCode: 302,
      })
    }

    const seo = buildFacetSeo(
      collection,
      facet,
      response.totalCount,
      response.page,
      response.items[0]?.title,
    )
    const related = buildRelatedFacets(facet, names).map((item) => ({
      label: item.label,
      facet: item.facet.slug,
    }))
    const hasExtraFilters =
      deps.year !== null || deps.region !== null || deps.sort !== "default"
    const noindex = response.totalCount < FACET_MIN_INDEX_TITLES || hasExtraFilters
    return { collection, facet, response, seo, related, noindex }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}

    const { collection, facet, response, seo, noindex } = loaderData
    const breadcrumbs = [
      { name: "Главная", url: `${SITE_URL}/` },
      { name: collection.chipTitle, url: `${SITE_URL}/${collection.slug}` },
      {
        name: seo.breadcrumbLabel,
        url: `${SITE_URL}/${collection.slug}/${facet.slug}`,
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
  const { collection, facet, response, seo, related } = Route.useLoaderData()
  const query: MediaQueryParams = {
    q: "",
    genre: null,
    year: facet.kind === "genre" ? facetQuery.year : null,
    region: facet.kind === "genre" ? facetQuery.region : null,
    sort: facet.kind === "genre" ? facetQuery.sort : "default",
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
        genreSlug: facet.kind === "genre" ? facet.slug : undefined,
        genreLabel: facet.kind === "genre" ? facet.value : undefined,
      }}
    />
  )
}
