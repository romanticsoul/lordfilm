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
} from "../model/types"

import { NON_FICTION_EXCLUDED_GENRES } from "../model/constants"
import { loadCatalogFacetNames } from "./facet-lookup.server"
import {
  buildMovieListQuery,
  mapMediaDetail,
  mapMediaListResponse,
  mapMediaSuggestion,
  mapMediaSummary,
  normalizeGetMediaParams,
} from "./map-poiskkino"

export const catalogFacetNamesServerFn = createServerFn({ method: "GET" })
  .validator((data: Record<string, unknown> | undefined) => data ?? {})
  .handler(async (): Promise<CatalogFacetNames> => {
    return loadCatalogFacetNames()
  })

function clampInteger(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, Math.trunc(value)))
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
  .validator((data: { id: number; limit?: number }) => ({
    id: clampInteger(data.id, 1, Number.MAX_SAFE_INTEGER),
    limit: clampInteger(data.limit ?? 5, 1, 20),
  }))
  .handler(async ({ data }): Promise<Media[]> => {
    const response = await requestPoiskkino<{
      movieId: number
      docs: PoiskkinoMovieSummary[]
    }>(`/v1/movies/${data.id}/similar`, { limit: data.limit })
    return response.docs.map(mapMediaSummary)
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
      ratingAverageFrom: 6,
      ratingAverageTo: 10,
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
