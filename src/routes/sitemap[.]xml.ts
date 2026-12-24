import { createFileRoute } from "@tanstack/react-router"

import { getSitemapIndexXml } from "@entities/media/api/sitemap.server"

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const xml = await getSitemapIndexXml()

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
