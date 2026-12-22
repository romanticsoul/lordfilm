import { createFileRoute, notFound, redirect } from "@tanstack/react-router"

import {
  createMediaJsonLd,
  getMediaBySlug,
  getMediaPlayers,
  getMediaSimilar,
} from "@entities/media"
import { WatchPage, WatchPageSkeleton } from "@pages/watch"
import { buildSeoHead } from "@shared/lib/seo-head"

export const Route = createFileRoute("/watch/$slug/")({
  loader: async ({ params }) => {
    const media = await getMediaBySlug(params.slug)
    if (!media) throw notFound()

    if (params.slug !== media.slug) {
      throw redirect({
        to: "/watch/$slug",
        params: { slug: media.slug },
        statusCode: 301,
      })
    }

    const [similar, players] = await Promise.all([
      getMediaSimilar(media),
      getMediaPlayers(media),
    ])

    return { media, similar, players }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}

    const { media } = loaderData
    const title = `${media.title} (${media.year}) смотреть онлайн — LORDFILM`
    const isSeries =
      media.isSeries || media.type === "tv-series" || media.type === "animated-series"
    const hasBackdrop = Boolean(media.backdrop)
    const image = media.backdrop || media.poster

    return {
      ...buildSeoHead({
        title,
        description: media.shortDescription || media.description,
        path: `/watch/${media.slug}`,
        image,
        imageAlt: `Кадр из «${media.title}» (${media.year})`,
        imageWidth: hasBackdrop ? 1344 : 600,
        imageHeight: hasBackdrop ? 756 : 900,
        type: isSeries ? "video.tv_show" : "video.movie",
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
