export const SITE_URL = (
  import.meta.env.VITE_SITE_URL ?? "http://localhost:3000"
).replace(/\/$/, "")

export const SITE_NAME = "LORDFILM"

const CONTACT_EMAIL_ENV = import.meta.env.VITE_CONTACT_EMAIL?.trim() ?? ""

function resolveContactEmail(): string {
  if (CONTACT_EMAIL_ENV) return CONTACT_EMAIL_ENV
  try {
    const hostname = new URL(SITE_URL).hostname
    if (hostname && hostname !== "localhost" && hostname !== "127.0.0.1") {
      return `copyright@${hostname}`
    }
  } catch {
    return ""
  }
  return ""
}

export const SITE_CONTACT_EMAIL = resolveContactEmail()

export const DEFAULT_SITE_TITLE = "LORDFILM — фильмы и сериалы онлайн в хорошем качестве"

export const DEFAULT_SITE_DESCRIPTION =
  "Онлайн-кинотеатр LORDFILM: фильмы, сериалы, мультфильмы и аниме в одном месте. Каталог с рейтингами, описаниями, актёрами и подборками."

export function buildCanonicalUrl(path: string) {
  return path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`
}
