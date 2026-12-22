import { createFileRoute, notFound, redirect } from "@tanstack/react-router"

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

    if (params.slug !== media.slug) {
      throw redirect({
        to: "/watch/$slug/people",
        params: { slug: media.slug },
        statusCode: 301,
      })
    }

    return { media }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}

    const { media } = loaderData
    const heading = getWatchPeopleHeading(media)
    const description = getWatchPeopleDescription(media, media.credits?.length ?? 0)
    const hasBackdrop = Boolean(media.backdrop)
    const image = media.backdrop || media.poster

    return {
      ...buildSeoHead({
        title: `${heading} — LORDFILM`,
        description,
        path: `/watch/${media.slug}/people`,
        image,
        imageAlt: `Кадр из «${media.title}» (${media.year})`,
        imageWidth: hasBackdrop ? 1344 : 600,
        imageHeight: hasBackdrop ? 756 : 900,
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
