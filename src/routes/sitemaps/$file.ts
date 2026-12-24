import { createFileRoute } from "@tanstack/react-router"

import { getSitemapFileXml } from "@entities/media/api/sitemap.server"

export const Route = createFileRoute("/sitemaps/$file")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const pathname = new URL(request.url).pathname
        const fileName = decodeURIComponent(pathname.slice(pathname.lastIndexOf("/") + 1))
        const xml = await getSitemapFileXml(fileName)

        if (!xml) {
          return new Response("Not Found", {
            status: 404,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          })
        }

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        })
      },
    },
  },
})
