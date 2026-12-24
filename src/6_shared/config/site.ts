const BUILD_SITE_URL = import.meta.env.VITE_SITE_URL?.trim()
const RUNTIME_SITE_URL =
  typeof window === "undefined" && typeof process !== "undefined"
    ? process.env.VITE_SITE_URL?.trim()
    : undefined

function resolveSiteUrl(): string {
  const configured = RUNTIME_SITE_URL || BUILD_SITE_URL
  if (configured) return configured.replace(/\/+$/, "")
  if (typeof window !== "undefined") return window.location.origin
  return "http://localhost:3000"
}

export const SITE_URL = resolveSiteUrl()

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
