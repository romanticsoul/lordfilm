import { createFileRoute, notFound } from "@tanstack/react-router"

import { createMediaPeopleJsonLd, getMediaBySlug } from "@entities/media"
import {
  getWatchPeopleDescription,
  getWatchPeopleHeading,
  WatchPeoplePage,
  WatchPeoplePageSkeleton,
} from "@pages/watch"
import { buildSeoHead } from "@shared/lib/seo-head"

export const Route = createFileRoute("/watch/$slug/people")({
  loader: async ({ params }) => {
    const media = await getMediaBySlug(params.slug)
    if (!media) throw notFound()

    return { media }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}

    const { media } = loaderData
    const heading = getWatchPeopleHeading(media)
    const description = getWatchPeopleDescription(media, media.credits?.length ?? 0)

    return {
      ...buildSeoHead({
        title: `${heading} — LORDFILM`,
        description,
        path: `/watch/${media.slug}/people`,
        image: media.poster,
      }),
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify(
            createMediaPeopleJsonLd(media, { title: heading, description }),
          ).replace(/</g, "\\u003c"),
        },
      ],
    }
  },
  pendingComponent: WatchPeoplePageSkeleton,
  component: WatchPeopleRoute,
})

function WatchPeopleRoute() {
  const { media } = Route.useLoaderData()

  return <WatchPeoplePage media={media} />
}
