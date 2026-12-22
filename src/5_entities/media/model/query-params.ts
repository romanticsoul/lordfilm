import type { MediaCollection } from "./collections"
import type { GetMediaParams, MediaSort } from "./types"

import { createGenreSlug } from "../lib/slug"
import { MEDIA_PAGE_SIZE, QUALITY_FILTERS, SORT_OPTIONS, YEAR_OPTIONS } from "./constants"

const GENRES = [
  "боевик",
  "биография",
  "военный",
  "детектив",
  "детский",
  "драма",
  "история",
  "комедия",
  "криминал",
  "мелодрама",
  "познавательный",
  "приключения",
  "семейный",
  "спорт",
  "триллер",
  "фантастика",
  "фэнтези",
] as const

export const GENRE_OPTIONS = GENRES.map((genre) => ({
  value: createGenreSlug(genre),
  label: genre,
}))

const YEAR_VALUES = new Set<string>(YEAR_OPTIONS.map((option) => option.value))

export type MediaQueryParams = {
  q: string
  genre: string | null
  year: string | null
  sort: MediaSort
  page: number
}

export type MediaSearch = {
  q?: string
  g?: string
  y?: string
  s?: MediaSort
  p?: number
}

export type FacetSearch = {
  p?: number
}

function getString(value: unknown) {
  return typeof value === "string" ? value : undefined
}

function parsePage(value: unknown): number | undefined {
  const rawPage =
    typeof value === "number"
      ? value
      : typeof value === "string"
        ? Number(value)
        : Number.NaN
  if (Number.isFinite(rawPage) && rawPage > 1) return Math.floor(rawPage)
  return undefined
}

export function validateFacetSearch(search: Record<string, unknown>): FacetSearch {
  const result: FacetSearch = {}
  const page = parsePage(search.p)
  if (page !== undefined) result.p = page
  return result
}

export function validateMediaSearch(search: Record<string, unknown>): MediaSearch {
  const result: MediaSearch = {}

  const q = getString(search.q)?.trim().slice(0, 100)
  if (q) result.q = q

  const genre = getString(search.g)
  if (genre && GENRE_OPTIONS.some((option) => option.value === genre)) {
    result.g = genre
  }

  const year = getString(search.y)
  if (year && YEAR_VALUES.has(year)) result.y = year

  const sortValue = getString(search.s)
  const sort = SORT_OPTIONS.find((option) => option.value === sortValue)?.value
  if (sort) result.s = sort

  const page = parsePage(search.p)
  if (page !== undefined) result.p = page

  return result
}

export function mediaSearchToQuery(search: MediaSearch = {}): MediaQueryParams {
  return {
    q: search.q ?? "",
    genre: search.g ?? null,
    year: search.y ?? null,
    sort: search.s ?? "default",
    page: search.p ?? 1,
  }
}

export function queryToMediaSearch(query: MediaQueryParams): MediaSearch {
  const search: MediaSearch = {}

  if (query.q) search.q = query.q
  if (query.genre) search.g = query.genre
  if (query.year && query.year !== "all") search.y = query.year
  if (query.sort !== "default") search.s = query.sort
  if (query.page > 1) search.p = query.page

  return search
}

export function getGenreNameBySlug(slug: string | null) {
  if (!slug) return undefined
  return GENRE_OPTIONS.find((option) => option.value === slug)?.label
}

function getYearRange(slug: string | null) {
  if (!slug || slug === "all") return {}

  if (slug === "before-1990") return { yearTo: 1989 }

  const [from, to] = slug.split("-").map(Number)
  if (!Number.isFinite(from) || !Number.isFinite(to)) return {}

  return { yearFrom: from, yearTo: to }
}

export function buildCollectionMediaParams(
  collection: MediaCollection,
  query: MediaQueryParams,
): GetMediaParams {
  const genreName = getGenreNameBySlug(query.genre)
  const baseGenres = collection.filters.genres
  const selectedGenres = genreName ? [genreName] : []

  return {
    ...QUALITY_FILTERS,
    types: collection.filters.types,
    // Базовый жанр подборки — обязательный, выбранный пользователем — любой из списка.
    requiredGenres: baseGenres?.length ? baseGenres : undefined,
    genres: selectedGenres.length ? selectedGenres : undefined,
    excludeGenres: collection.filters.excludeGenres,
    countries: collection.filters.countries,
    excludeCountries: collection.filters.excludeCountries,
    studios: collection.filters.studios,
    isSeries: collection.filters.isSeries,
    ...getYearRange(query.year),
    sort: query.sort,
    page: query.page,
    limit: MEDIA_PAGE_SIZE,
  }
}

export function buildSearchMediaParams(query: MediaQueryParams): GetMediaParams {
  const genreName = getGenreNameBySlug(query.genre)

  return {
    query: query.q || undefined,
    genres: genreName ? [genreName] : undefined,
    ...getYearRange(query.year),
    sort: query.sort,
    page: query.page,
    limit: MEDIA_PAGE_SIZE,
  }
}
