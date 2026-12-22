import { buildCanonicalUrl, SITE_NAME, SITE_URL } from "@shared/config/site"

type SeoHeadOptions = {
  title: string
  description: string
  path: string
  image?: string
  type?: "website" | "video.other" | "profile"
  robots?: string
}

export function buildSeoHead({
  title,
  description,
  path,
  image,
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
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { name: "twitter:card", content: imageUrl ? "summary_large_image" : "summary" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
  ]

  if (robots) {
    meta.push({ name: "robots", content: robots })
  }

  if (imageUrl) {
    meta.push(
      { property: "og:image", content: imageUrl },
      { name: "twitter:image", content: imageUrl },
    )
  }

  return {
    meta,
    links: [{ rel: "canonical", href: url }],
  }
}
