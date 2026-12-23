import { createFileRoute, notFound, redirect } from "@tanstack/react-router"

import {
  buildFacetMediaParams,
  buildFacetSeo,
  buildRelatedFacets,
  createCollectionJsonLd,
  FACET_MIN_INDEX_TITLES,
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
  loaderDeps: ({ search }) => ({ page: search.p ?? 1 }),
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
        search: deps.page > 1 ? { p: deps.page } : {},
        statusCode: 301,
      })
    }

    const response = await getMedia(buildFacetMediaParams(collection, facet, deps.page))
    if (response.totalPages > 0 && deps.page > response.totalPages) {
      throw redirect({
        to: "/$collection/$facet",
        params: { collection: collection.slug, facet: facet.slug },
        search: response.totalPages > 1 ? { p: response.totalPages } : {},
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
    const noindex = response.totalCount < FACET_MIN_INDEX_TITLES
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
  const { collection, response, seo, related } = Route.useLoaderData()
  const query: MediaQueryParams = {
    q: "",
    genre: null,
    year: null,
    region: null,
    sort: "default",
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
      }}
    />
  )
}
