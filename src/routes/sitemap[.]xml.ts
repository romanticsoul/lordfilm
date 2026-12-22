import { createFileRoute } from "@tanstack/react-router"

import { getSitemapXml } from "@entities/media/api/sitemap.server"

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url)
        const section = url.searchParams.get("section")
        const pageRaw = url.searchParams.get("page")
        const page = pageRaw ? Number(pageRaw) : undefined
        const xml = await getSitemapXml({ section, page })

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
