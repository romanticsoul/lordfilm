import { slugifyTitle } from "@shared/lib/slug"

export function createMediaSlug(id: number, title: string, year: number) {
  return `${id}-${slugifyTitle(title)}-${year}`
}

export function parseMediaId(slug: string) {
  const [idPart] = slug.split("-")
  const id = Number(idPart)
  return Number.isFinite(id) ? id : null
}

export function createGenreSlug(genre: string) {
  return slugifyTitle(genre)
}
