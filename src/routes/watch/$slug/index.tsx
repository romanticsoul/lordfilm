import { createFileRoute, notFound } from "@tanstack/react-router"

import {
  createMediaJsonLd,
  getKinoboxPlayers,
  getMediaBySlug,
  getMediaSimilar,
} from "@entities/media"
import { WatchPage, WatchPageSkeleton } from "@pages/watch"
import { buildSeoHead } from "@shared/lib/seo-head"

export const Route = createFileRoute("/watch/$slug/")({
  loader: async ({ params }) => {
    const media = await getMediaBySlug(params.slug)
    if (!media) throw notFound()

    const [similar, players] = await Promise.all([
      getMediaSimilar(media),
      getKinoboxPlayers(media.id),
    ])

    return { media, similar, players }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}

    const { media } = loaderData
    const title = `${media.title} (${media.year}) смотреть онлайн — LORDFILM`

    return {
      ...buildSeoHead({
        title,
        description: media.shortDescription || media.description,
        path: `/watch/${media.slug}`,
        image: media.poster,
      }),
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify(createMediaJsonLd(media)).replace(/</g, "\\u003c"),
        },
      ],
    }
  },
  pendingComponent: WatchPageSkeleton,
  component: WatchRoute,
})

function WatchRoute() {
  const { media, similar, players } = Route.useLoaderData()

  return <WatchPage media={media} similar={similar} players={players} />
}
