import { createFileRoute } from "@tanstack/react-router"

import { getHomePageData, HomePage } from "@pages/home"
import { DEFAULT_SITE_DESCRIPTION, DEFAULT_SITE_TITLE } from "@shared/config/site"
import { buildSeoHead } from "@shared/lib/seo-head"
import { createSiteJsonLd } from "@shared/lib/site-json-ld"

export const Route = createFileRoute("/")({
  loader: () => getHomePageData(),
  head: ({ loaderData }) => {
    const featured = loaderData?.featured[0]
    const image = featured?.backdrop || featured?.poster
    const hasBackdrop = Boolean(featured?.backdrop)

    return {
      ...buildSeoHead({
        title: DEFAULT_SITE_TITLE,
        description: DEFAULT_SITE_DESCRIPTION,
        path: "/",
        image,
        imageAlt: featured ? `Кадр из «${featured.title}»` : undefined,
        imageWidth: image ? (hasBackdrop ? 1344 : 600) : undefined,
        imageHeight: image ? (hasBackdrop ? 756 : 900) : undefined,
      }),
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify(createSiteJsonLd()).replace(/</g, "\\u003c"),
        },
      ],
    }
  },
  component: HomeRoute,
})

function HomeRoute() {
  const data = Route.useLoaderData()

  return <HomePage data={data} />
}
