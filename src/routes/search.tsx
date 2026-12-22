import { createFileRoute } from "@tanstack/react-router"

import {
  buildSearchMediaParams,
  getMedia,
  mediaSearchToQuery,
  validateMediaSearch,
} from "@entities/media"
import { SearchPage, SearchPageSkeleton } from "@pages/search"
import { buildSeoHead } from "@shared/lib/seo-head"

export const Route = createFileRoute("/search")({
  validateSearch: validateMediaSearch,
  loaderDeps: ({ search }) => mediaSearchToQuery(search),
  loader: async ({ deps }) => {
    const response = await getMedia(buildSearchMediaParams(deps))
    return { response }
  },
  head: () =>
    buildSeoHead({
      title: "Поиск по каталогу — LORDFILM",
      description:
        "Найдите фильм, сериал, мультфильм или аниме в каталоге LORDFILM: поиск по названию, жанру и году выхода.",
      path: "/search",
    }),
  pendingComponent: SearchPageSkeleton,
  component: SearchRoute,
})

function SearchRoute() {
  const search = Route.useSearch()
  const query = mediaSearchToQuery(search)
  const { response } = Route.useLoaderData()

  return <SearchPage search={search} query={query} response={response} />
}
