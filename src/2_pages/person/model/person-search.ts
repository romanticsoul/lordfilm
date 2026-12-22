export const PERSON_PAGE_SIZE = 20

export type PersonSearch = {
  p?: number
}

export function validatePersonSearch(search: Record<string, unknown>): PersonSearch {
  const raw = search.p
  const value =
    typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw) : Number.NaN
  if (Number.isFinite(value) && value > 1) {
    return { p: Math.floor(value) }
  }
  return {}
}
