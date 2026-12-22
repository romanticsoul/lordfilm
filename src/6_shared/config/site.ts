export const SITE_URL = (
  import.meta.env.VITE_SITE_URL ?? "http://localhost:3000"
).replace(/\/$/, "")

export const SITE_NAME = "LORDFILM"

export const DEFAULT_SITE_TITLE = "LORDFILM — фильмы и сериалы онлайн в хорошем качестве"

export const DEFAULT_SITE_DESCRIPTION =
  "Онлайн-кинотеатр LORDFILM: фильмы, сериалы, мультфильмы и аниме в одном месте. Каталог с рейтингами, описаниями, актёрами и подборками."

export function buildCanonicalUrl(path: string) {
  return path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`
}
