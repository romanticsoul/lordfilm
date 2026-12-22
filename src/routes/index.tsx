import { createFileRoute } from "@tanstack/react-router"

import { getHomePageData, HomePage } from "@pages/home"
import { DEFAULT_SITE_DESCRIPTION, DEFAULT_SITE_TITLE } from "@shared/config/site"
import { buildSeoHead } from "@shared/lib/seo-head"

export const Route = createFileRoute("/")({
  loader: () => getHomePageData(),
  head: () =>
    buildSeoHead({
      title: DEFAULT_SITE_TITLE,
      description: DEFAULT_SITE_DESCRIPTION,
      path: "/",
    }),
  component: HomeRoute,
})

function HomeRoute() {
  const data = Route.useLoaderData()

  return <HomePage data={data} />
}
