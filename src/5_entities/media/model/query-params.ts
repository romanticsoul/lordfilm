import type { MediaCollection } from "./collections"
import type { GetMediaParams, MediaSort } from "./types"

import { createGenreSlug } from "../lib/slug"
import { MEDIA_PAGE_SIZE, QUALITY_FILTERS, SORT_OPTIONS, YEAR_OPTIONS } from "./constants"
import { getRegionBySlug, isMediaRegionSlug, type MediaRegionSlug } from "./regions"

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
  region: MediaRegionSlug | null
  country: string | null
  sort: MediaSort
  page: number
}

export type MediaSearch = {
  q?: string
  g?: string
  y?: string
  r?: MediaRegionSlug
  s?: MediaSort
  p?: number
}

export type FacetSearch = {
  s?: MediaSort
  p?: number
}

export type FacetQueryParams = {
  sort: MediaSort
  page: number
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

function parseSortValue(value: unknown): MediaSort | undefined {
  const sortValue = getString(value)
  return SORT_OPTIONS.find((option) => option.value === sortValue)?.value
}

export function validateFacetSearch(search: Record<string, unknown>): FacetSearch {
  const result: FacetSearch = {}

  const sort = parseSortValue(search.s)
  if (sort) result.s = sort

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

  const region = getString(search.r)
  if (region && isMediaRegionSlug(region)) result.r = region

  const sort = parseSortValue(search.s)
  if (sort) result.s = sort

  const page = parsePage(search.p)
  if (page !== undefined) result.p = page

  return result
}

export function facetSearchToQuery(search: FacetSearch = {}): FacetQueryParams {
  return {
    sort: search.s ?? "default",
    page: search.p ?? 1,
  }
}

export function facetQueryToSearch(query: FacetQueryParams): FacetSearch {
  const search: FacetSearch = {}
  if (query.sort !== "default") search.s = query.sort
  if (query.page > 1) search.p = query.page
  return search
}

export function mediaSearchToQuery(search: MediaSearch = {}): MediaQueryParams {
  return createMediaQueryParams({
    q: search.q ?? "",
    genre: search.g ?? null,
    year: search.y ?? null,
    region: isMediaRegionSlug(search.r) ? search.r : null,
    sort: search.s ?? "default",
    page: search.p ?? 1,
  })
}

export function createMediaQueryParams(
  overrides: Partial<MediaQueryParams> = {},
): MediaQueryParams {
  return {
    q: "",
    genre: null,
    year: null,
    region: null,
    country: null,
    sort: "default",
    page: 1,
    ...overrides,
  }
}

export function queryToMediaSearch(query: MediaQueryParams): MediaSearch {
  const search: MediaSearch = {}

  if (query.q) search.q = query.q
  if (query.genre) search.g = query.genre
  if (query.year && query.year !== "all") search.y = query.year
  if (query.region) search.r = query.region
  if (query.sort !== "default") search.s = query.sort
  if (query.page > 1) search.p = query.page

  return search
}

export function getGenreNameBySlug(slug: string | null) {
  if (!slug) return undefined
  return GENRE_OPTIONS.find((option) => option.value === slug)?.label
}

export function getYearRange(slug: string | null) {
  if (!slug || slug === "all") return {}

  if (slug === "before-1990") return { yearTo: 1989 }

  const [from, to] = slug.split("-").map(Number)
  if (!Number.isFinite(from) || !Number.isFinite(to)) return {}

  return { yearFrom: from, yearTo: to }
}

export function resolveRegionCountryFilters(
  collection: MediaCollection,
  regionSlug: MediaRegionSlug | null,
): Pick<GetMediaParams, "countries" | "excludeCountries"> {
  const baseCountries = collection.filters.countries ?? []
  const baseExclude = collection.filters.excludeCountries ?? []
  const region = getRegionBySlug(regionSlug)

  if (!region) {
    return {
      countries: baseCountries.length ? [...baseCountries] : undefined,
      excludeCountries: baseExclude.length ? [...baseExclude] : undefined,
    }
  }

  const regionCountries = [...region.countries]
  if (baseCountries.length > 0) {
    const allowed = regionCountries.filter((country) => baseCountries.includes(country))
    if (allowed.length === 0) {
      return {
        countries: [...baseCountries],
        excludeCountries: [...new Set([...baseExclude, ...baseCountries])],
      }
    }
    return {
      countries: allowed,
      excludeCountries: baseExclude.length ? [...baseExclude] : undefined,
    }
  }

  const allowed = regionCountries.filter((country) => !baseExclude.includes(country))
  if (allowed.length === 0) {
    return {
      countries: regionCountries,
      excludeCountries: [...new Set([...baseExclude, ...regionCountries])],
    }
  }
  return {
    countries: allowed,
    excludeCountries: baseExclude.length ? [...baseExclude] : undefined,
  }
}

export function buildCollectionMediaParams(
  collection: MediaCollection,
  query: { sort?: MediaSort; page?: number } = {},
): GetMediaParams {
  return {
    ...QUALITY_FILTERS,
    types: collection.filters.types,
    requiredGenres: collection.filters.genres?.length
      ? [...collection.filters.genres]
      : undefined,
    excludeGenres: collection.filters.excludeGenres,
    countries: collection.filters.countries,
    excludeCountries: collection.filters.excludeCountries,
    studios: collection.filters.studios,
    isSeries: collection.filters.isSeries,
    sort: query.sort ?? "default",
    page: query.page ?? 1,
    limit: MEDIA_PAGE_SIZE,
  }
}

export function buildSearchMediaParams(query: MediaQueryParams): GetMediaParams {
  const genreName = getGenreNameBySlug(query.genre)
  const region = getRegionBySlug(query.region)

  return {
    query: query.q || undefined,
    genres: genreName ? [genreName] : undefined,
    countries: region ? [...region.countries] : undefined,
    ...getYearRange(query.year),
    sort: query.sort,
    page: query.page,
    limit: MEDIA_PAGE_SIZE,
  }
}

export function buildCollectionFilterSegments(filters: {
  genre?: string | null
  year?: string | null
  region?: MediaRegionSlug | null
  country?: string | null
}): string[] {
  const segments: string[] = []
  if (filters.genre) segments.push(filters.genre)
  if (filters.year) segments.push(filters.year)
  const place = filters.region ?? filters.country
  if (place) segments.push(place)
  return segments
}
