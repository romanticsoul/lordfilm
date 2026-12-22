import { createFileRoute, notFound } from "@tanstack/react-router"

import {
  buildCollectionMediaParams,
  getCollectionBySlug,
  getMedia,
  mediaSearchToQuery,
  validateMediaSearch,
} from "@entities/media"
import { CollectionPage, CollectionPageSkeleton } from "@pages/collection"
import { buildSeoHead } from "@shared/lib/seo-head"

export const Route = createFileRoute("/$collection")({
  validateSearch: validateMediaSearch,
  loaderDeps: ({ search }) => mediaSearchToQuery(search),
  loader: async ({ params, deps }) => {
    const collection = getCollectionBySlug(params.collection)
    if (!collection) throw notFound()

    const response = await getMedia(buildCollectionMediaParams(collection, deps))

    return { collection, response }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}

    const { collection } = loaderData

    return buildSeoHead({
      title: `${collection.title} — LORDFILM`,
      description: collection.description,
      path: `/${collection.slug}`,
    })
  },
  pendingComponent: CollectionPageSkeleton,
  component: CollectionRoute,
})

function CollectionRoute() {
  const search = Route.useSearch()
  const query = mediaSearchToQuery(search)
  const { collection, response } = Route.useLoaderData()

  return <CollectionPage collection={collection} query={query} response={response} />
}
