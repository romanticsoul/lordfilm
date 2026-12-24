import { buildSeoHead } from "@shared/lib/seo-head"

import { createInfoPageJsonLd } from "./info-json-ld"

export function buildInfoPageHead(options: {
  title: string
  description: string
  path: string
  type?: "AboutPage" | "WebPage"
}) {
  return {
    ...buildSeoHead({
      title: options.title,
      description: options.description,
      path: options.path,
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(
          createInfoPageJsonLd({
            type: options.type,
            name: options.title,
            description: options.description,
            path: options.path,
          }),
        ).replace(/</g, "\\u003c"),
      },
    ],
  }
}
