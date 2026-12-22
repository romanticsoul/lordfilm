import { createFileRoute, notFound, redirect } from "@tanstack/react-router"

import {
  buildPersonMetaDescription,
  createPersonJsonLd,
  getPersonById,
  getPersonMovies,
} from "@entities/person"
import {
  PERSON_PAGE_SIZE,
  PersonPage,
  PersonPageSkeleton,
  validatePersonSearch,
} from "@pages/person"
import { buildSeoHead } from "@shared/lib/seo-head"
import { createPersonSlug, parsePersonId } from "@shared/lib/slug"

export const Route = createFileRoute("/person/$slug")({
  validateSearch: validatePersonSearch,
  loaderDeps: ({ search }) => ({ page: search.p ?? 1 }),
  loader: async ({ params, deps }) => {
    const personId = parsePersonId(params.slug)
    if (!personId) throw notFound()

    const [person, filmography] = await Promise.all([
      getPersonById(personId),
      getPersonMovies(personId, deps.page, PERSON_PAGE_SIZE),
    ])
    if (!person || !filmography) throw notFound()

    const canonicalSlug = createPersonSlug(person.id, person.name)
    if (params.slug !== canonicalSlug) {
      throw redirect({
        to: "/person/$slug",
        params: { slug: canonicalSlug },
        search: deps.page > 1 ? { p: deps.page } : {},
        statusCode: 301,
      })
    }

    if (filmography.totalPages > 0 && deps.page > filmography.totalPages) {
      throw redirect({
        to: "/person/$slug",
        params: { slug: canonicalSlug },
        search: filmography.totalPages > 1 ? { p: filmography.totalPages } : {},
        statusCode: 302,
      })
    }

    return { person, filmography }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}

    const { person, filmography } = loaderData
    const page = filmography.page
    const canonicalPath = `/person/${person.slug}${page > 1 ? `?p=${page}` : ""}`
    const title =
      page > 1
        ? `${person.name} — фильмография, страница ${page} — LORDFILM`
        : `${person.name} — фильмография, фото и фильмы с участием — LORDFILM`
    const description = buildPersonMetaDescription(person)

    return {
      ...buildSeoHead({
        title,
        description,
        path: canonicalPath,
        image: person.photo,
        imageAlt: `${person.name} — фото`,
        type: "profile",
      }),
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify(createPersonJsonLd(person)).replace(/</g, "\\u003c"),
        },
      ],
    }
  },
  pendingComponent: PersonPageSkeleton,
  component: PersonRoute,
})

function PersonRoute() {
  const { person, filmography } = Route.useLoaderData()

  return <PersonPage person={person} filmography={filmography} />
}
