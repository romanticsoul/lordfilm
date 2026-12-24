import { createRootRoute } from "@tanstack/react-router"

import { RootDocument } from "@app/layouts/root"
import { ErrorPage } from "@pages/error"
import { NotFoundPage } from "@pages/not-found"
import { DEFAULT_SITE_DESCRIPTION, DEFAULT_SITE_TITLE } from "@shared/config/site"

import appCss from "../1_app/style/globals.css?url"

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: DEFAULT_SITE_TITLE },
      { name: "description", content: DEFAULT_SITE_DESCRIPTION },
      {
        name: "turbo-verification",
        content: "7647966b7343c29048673252e490f736",
      },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png", sizes: "180x180" },
      { rel: "preconnect", href: "https://cdnrrviubnyuntopbez5.svc.cdn.yandex.net" },
      { rel: "dns-prefetch", href: "https://avatars.mds.yandex.net" },
      { rel: "dns-prefetch", href: "https://image.tmdb.org" },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFoundPage,
  errorComponent: ErrorPage,
})
