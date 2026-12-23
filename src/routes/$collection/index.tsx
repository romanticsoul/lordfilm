import { createFileRoute, notFound } from "@tanstack/react-router"

import {
  buildCollectionMediaParams,
  createCollectionJsonLd,
  createMediaQueryParams,
  facetSearchToQuery,
  getCollectionBySlug,
  getMedia,
  validateFacetSearch,
} from "@entities/media"
import { CollectionPage, CollectionPageSkeleton } from "@pages/collection"
import { SITE_URL } from "@shared/config/site"
import { buildSeoHead } from "@shared/lib/seo-head"

export const Route = createFileRoute("/$collection/")({
  validateSearch: validateFacetSearch,
  loaderDeps: ({ search }) => facetSearchToQuery(search),
  loader: async ({ params, deps }) => {
    const collection = getCollectionBySlug(params.collection)
    if (!collection) throw notFound()

    const response = await getMedia(buildCollectionMediaParams(collection, deps))
    const noindex = deps.sort !== "default"

    return { collection, response, noindex }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}

    const { collection, response, noindex } = loaderData
    const page = response.page
    const canonicalPath = `/${collection.slug}${page > 1 ? `?p=${page}` : ""}`
    const title =
      page > 1
        ? `${collection.title} — страница ${page} — LORDFILM`
        : `${collection.title} — LORDFILM`
    const parent = collection.parentSlug
      ? getCollectionBySlug(collection.parentSlug)
      : null
    const breadcrumbs = [
      { name: "Главная", url: `${SITE_URL}/` },
      ...(parent ? [{ name: parent.chipTitle, url: `${SITE_URL}/${parent.slug}` }] : []),
      { name: collection.chipTitle, url: `${SITE_URL}/${collection.slug}` },
    ]
    const jsonLd = createCollectionJsonLd({
      name: collection.title,
      description: collection.description,
      path: canonicalPath,
      items: response.items,
      breadcrumbs,
    })

    return {
      ...buildSeoHead({
        title,
        description: collection.description,
        path: canonicalPath,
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
  component: CollectionRoute,
})

function CollectionRoute() {
  const search = Route.useSearch()
  const listQuery = facetSearchToQuery(search)
  const { collection, response } = Route.useLoaderData()
  const query = createMediaQueryParams({
    sort: listQuery.sort,
    page: response.page,
  })

  return <CollectionPage collection={collection} query={query} response={response} />
}
