import { buildCanonicalUrl, SITE_NAME, SITE_URL } from "@shared/config/site"

type SeoHeadOptions = {
  title: string
  description: string
  path: string
  image?: string
  imageAlt?: string
  imageWidth?: number
  imageHeight?: number
  type?: "website" | "video.movie" | "video.tv_show" | "video.other" | "profile"
  robots?: string
}

export function buildSeoHead({
  title,
  description,
  path,
  image,
  imageAlt,
  imageWidth,
  imageHeight,
  type = "website",
  robots,
}: SeoHeadOptions) {
  const url = buildCanonicalUrl(path)
  const imageUrl = image
    ? image.startsWith("http")
      ? image
      : `${SITE_URL}${image}`
    : undefined

  const meta: Array<Record<string, string>> = [
    { title },
    { name: "description", content: description },
    { property: "og:type", content: type },
    { property: "og:locale", content: "ru_RU" },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { name: "twitter:card", content: imageUrl ? "summary_large_image" : "summary" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:url", content: url },
  ]

  if (robots) {
    meta.push({ name: "robots", content: robots })
  }

  if (imageUrl) {
    meta.push(
      { property: "og:image", content: imageUrl },
      { name: "twitter:image", content: imageUrl },
    )
    if (imageAlt) {
      meta.push(
        { property: "og:image:alt", content: imageAlt },
        { name: "twitter:image:alt", content: imageAlt },
      )
    }
    if (imageWidth) {
      meta.push({ property: "og:image:width", content: String(imageWidth) })
    }
    if (imageHeight) {
      meta.push({ property: "og:image:height", content: String(imageHeight) })
    }
  }

  return {
    meta,
    links: [{ rel: "canonical", href: url }],
  }
}
