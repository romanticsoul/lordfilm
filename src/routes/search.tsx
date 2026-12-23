import { createFileRoute } from "@tanstack/react-router"

import {
  buildSearchMediaParams,
  createSearchJsonLd,
  getMedia,
  mediaSearchToQuery,
  validateMediaSearch,
} from "@entities/media"
import { SearchPage, SearchPageSkeleton } from "@pages/search"
import { buildSeoHead } from "@shared/lib/seo-head"

const SEARCH_TITLE = "Поиск фильмов и сериалов онлайн — LORDFILM"
const SEARCH_DESCRIPTION =
  "Исследуйте тысячи фильмов, сериалов, мультфильмов и аниме: от культовых хитов до свежих новинок. Находите уникальные истории для любого настроения."

export const Route = createFileRoute("/search")({
  validateSearch: validateMediaSearch,
  loaderDeps: ({ search }) => mediaSearchToQuery(search),
  loader: async ({ deps }) => {
    const response = await getMedia(buildSearchMediaParams(deps))
    const noindex =
      deps.q !== "" ||
      deps.genre !== null ||
      deps.year !== null ||
      deps.region !== null ||
      deps.sort !== "default" ||
      deps.page > 1
    return { response, query: deps, noindex }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}

    const { response, query, noindex } = loaderData
    const title = query.q
      ? `Поиск: «${query.q}» — LORDFILM`
      : noindex
        ? "Поиск по каталогу — LORDFILM"
        : SEARCH_TITLE
    const description = query.q
      ? `Результаты поиска по запросу «${query.q}» в каталоге LORDFILM: фильмы, сериалы, мультфильмы и аниме.`
      : SEARCH_DESCRIPTION
    const jsonLd = createSearchJsonLd({
      name: query.q ? `Результаты по запросу «${query.q}»` : "Поиск по всей коллекции",
      description,
      items: response.items,
    })

    const image = response.items[0]?.poster

    return {
      ...buildSeoHead({
        title,
        description,
        path: "/search",
        image,
        imageAlt: "Поиск по каталогу LORDFILM",
        imageWidth: image ? 600 : undefined,
        imageHeight: image ? 900 : undefined,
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
  pendingComponent: SearchPageSkeleton,
  component: SearchRoute,
})

function SearchRoute() {
  const search = Route.useSearch()
  const query = mediaSearchToQuery(search)
  const { response } = Route.useLoaderData()

  return <SearchPage search={search} query={query} response={response} />
}
