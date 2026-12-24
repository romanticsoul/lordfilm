import { SITE_NAME, SITE_URL } from "@shared/config/site"

type InfoPageType = "AboutPage" | "WebPage"

export function createInfoPageJsonLd(options: {
  type?: InfoPageType
  name: string
  description: string
  path: string
}) {
  const type = options.type ?? "WebPage"
  const url = `${SITE_URL}${options.path}`
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Главная", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: options.name, item: url },
        ],
      },
      {
        "@type": type,
        "@id": `${url}#page`,
        url,
        name: options.name,
        description: options.description,
        inLanguage: "ru",
        isPartOf: {
          "@type": "WebSite",
          "@id": `${SITE_URL}/#website`,
          name: SITE_NAME,
          url: `${SITE_URL}/`,
        },
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
    ],
  }
}
