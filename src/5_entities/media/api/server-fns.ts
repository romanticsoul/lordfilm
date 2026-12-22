import { createServerFn } from "@tanstack/react-start"

import type {
  PoiskkinoListResponse,
  PoiskkinoMovieDetail,
  PoiskkinoMovieSummary,
  PoiskkinoQueryParams,
} from "@shared/api/poiskkino"

import { PoiskkinoApiError, requestPoiskkino } from "@shared/api/poiskkino/client.server"

import type { CatalogFacetNames } from "../model/facets"
import type {
  GetMediaParams,
  Media,
  MediaResponse,
  MediaSuggestion,
  MediaType,
} from "../model/types"

import { NON_FICTION_EXCLUDED_GENRES } from "../model/constants"
import {
  buildMovieListQuery,
  mapMediaDetail,
  mapMediaListResponse,
  mapMediaSuggestion,
  mapMediaSummary,
  normalizeGetMediaParams,
} from "./map-poiskkino"

let facetNamesPromise: Promise<CatalogFacetNames> | null = null

async function loadCatalogFacetNames(): Promise<CatalogFacetNames> {
  const [genres, countries] = await Promise.all([
    requestPoiskkino<{ docs: Array<{ name: string }> }>("/v1/genres"),
    requestPoiskkino<{ docs: Array<{ name: string }> }>("/v1/countries"),
  ])

  return {
    genres: genres.docs.map((genre) => genre.name),
    countries: countries.docs.map((country) => country.name),
  }
}

export const catalogFacetNamesServerFn = createServerFn({ method: "GET" })
  .validator((data: Record<string, unknown> | undefined) => data ?? {})
  .handler(async (): Promise<CatalogFacetNames> => {
    facetNamesPromise ??= loadCatalogFacetNames().catch((error: unknown) => {
      facetNamesPromise = null
      throw error
    })
    return facetNamesPromise
  })

function clampInteger(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, Math.trunc(value)))
}

const MEDIA_TYPES: readonly MediaType[] = [
  "movie",
  "tv-series",
  "cartoon",
  "animated-series",
  "anime",
]

function normalizeMediaType(value: unknown): MediaType {
  return MEDIA_TYPES.find((type) => type === value) ?? "movie"
}

function normalizeStringList(value: unknown, maxItems: number): string[] {
  if (!Array.isArray(value)) return []
  const result: string[] = []
  for (const item of value) {
    if (typeof item !== "string") continue
    const trimmed = item.trim()
    if (trimmed && !result.includes(trimmed)) result.push(trimmed)
    if (result.length >= maxItems) break
  }
  return result
}

function sampleRandom<T>(items: T[], count: number): T[] {
  const pool = [...items]
  const size = Math.min(count, pool.length)
  for (let index = 0; index < size; index += 1) {
    const swapIndex = index + Math.floor(Math.random() * (pool.length - index))
    const current = pool[index]
    pool[index] = pool[swapIndex]
    pool[swapIndex] = current
  }
  return pool.slice(0, size)
}

async function requestMovieDetail(slug: string): Promise<Media | null> {
  try {
    const detail = await requestPoiskkino<PoiskkinoMovieDetail>(
      `/v1/movies/${encodeURIComponent(slug)}`,
    )
    return mapMediaDetail(detail)
  } catch (error) {
    if (error instanceof PoiskkinoApiError && error.status === 404) return null
    throw error
  }
}

export const listMediaServerFn = createServerFn({ method: "GET" })
  .validator((data: GetMediaParams) => normalizeGetMediaParams(data ?? {}))
  .handler(async ({ data }): Promise<MediaResponse> => {
    const response = await requestPoiskkino<PoiskkinoListResponse<PoiskkinoMovieSummary>>(
      "/v1/movies",
      buildMovieListQuery(data),
    )
    return mapMediaListResponse(response)
  })

export const movieBySlugServerFn = createServerFn({ method: "GET" })
  .validator((data: { slug: string }) => ({
    slug: data.slug.trim().slice(0, 300),
  }))
  .handler(async ({ data }): Promise<Media | null> => {
    if (!data.slug) return null
    return requestMovieDetail(data.slug)
  })

export const similarMoviesServerFn = createServerFn({ method: "GET" })
  .validator(
    (data: {
      id: number
      type: MediaType
      year: number
      genres: string[]
      countries: string[]
      limit?: number
    }) => ({
      id: clampInteger(data.id, 1, Number.MAX_SAFE_INTEGER),
      type: normalizeMediaType(data.type),
      year: clampInteger(data.year, 1800, 2200),
      genres: normalizeStringList(data.genres, 2),
      countries: normalizeStringList(data.countries, 10),
      limit: clampInteger(data.limit ?? 5, 1, 20),
    }),
  )
  .handler(async ({ data }): Promise<Media[]> => {
    // Механика старого сайта: та же тип/страны/первые 2 жанра (через "+"),
    // рейтинг КП 6–10, год ±5, исключение текущего тайтла (через "!"),
    // 30 кандидатов и случайная выборка 5.
    const params: GetMediaParams = {
      types: [data.type],
      excludeIds: [data.id],
      requiredGenres: data.genres,
      countries: data.countries,
      ratingKpFrom: 6,
      ratingKpTo: 10,
      yearFrom: Math.max(1800, data.year - 5),
      yearTo: Math.min(2200, data.year + 5),
      sort: "rating",
      page: 1,
      limit: 30,
    }
    const response = await requestPoiskkino<PoiskkinoListResponse<PoiskkinoMovieSummary>>(
      "/v1/movies",
      buildMovieListQuery(params),
    )
    return sampleRandom(response.docs.map(mapMediaSummary), data.limit)
  })

export const featuredMoviesServerFn = createServerFn({ method: "GET" })
  .validator((data: { limit: number }) => ({
    limit: clampInteger(data.limit, 1, 10),
  }))
  .handler(async ({ data }): Promise<Media[]> => {
    const currentYear = new Date().getFullYear()
    const query = buildMovieListQuery({
      types: ["movie", "tv-series"],
      excludeGenres: [...NON_FICTION_EXCLUDED_GENRES],
      ratingKpFrom: 6,
      ratingKpTo: 10,
      votesKpFrom: 10000,
      yearFrom: currentYear - 2,
      yearTo: currentYear,
      sort: "default",
      limit: data.limit,
      page: 1,
    })
    const response = await requestPoiskkino<PoiskkinoListResponse<PoiskkinoMovieSummary>>(
      "/v1/movies",
      query,
    )
    const items = await Promise.all(
      response.docs.map(async (doc) => {
        const detail = await requestMovieDetail(doc.slug)
        return detail ?? mapMediaSummary(doc)
      }),
    )
    return items
  })

export const topRatedMoviesServerFn = createServerFn({ method: "GET" })
  .validator((data: { limit: number }) => ({
    limit: clampInteger(data.limit, 1, 50),
  }))
  .handler(async ({ data }): Promise<Media[]> => {
    const query = buildMovieListQuery({
      types: ["movie", "tv-series"],
      excludeGenres: [...NON_FICTION_EXCLUDED_GENRES],
      votesKpFrom: 100000,
      sort: "rating",
      limit: data.limit,
      page: 1,
    })
    const response = await requestPoiskkino<PoiskkinoListResponse<PoiskkinoMovieSummary>>(
      "/v1/movies",
      query,
    )
    return response.docs.map(mapMediaSummary)
  })

export const searchMediaSuggestions = createServerFn({ method: "GET" })
  .validator((data: { query: string; limit?: number }) => ({
    query: data.query.trim().slice(0, 100),
    limit: clampInteger(data.limit ?? 8, 1, 10),
  }))
  .handler(async ({ data }): Promise<MediaSuggestion[]> => {
    const query: PoiskkinoQueryParams = {
      sort: "-votes.kp",
      limit: data.limit,
      page: 1,
    }
    if (data.query) query.q = data.query

    const response = await requestPoiskkino<PoiskkinoListResponse<PoiskkinoMovieSummary>>(
      "/v1/movies",
      query,
    )
    return response.docs.map(mapMediaSuggestion)
  })
