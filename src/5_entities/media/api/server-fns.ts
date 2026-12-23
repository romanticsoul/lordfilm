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

import { getCollectionBySlug } from "../model/collections"
import { NON_FICTION_EXCLUDED_GENRES } from "../model/constants"
import {
  countFacetRowsForResolved,
  filterFacetRowsForCollection,
} from "../model/facet-index"
import { FACET_MIN_INDEX_TITLES, resolveCollectionFacetPath } from "../model/facets"
import { loadCatalogFacetNames } from "./facet-lookup.server"
import { loadQualityFacetRows } from "./facet-rows.server"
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

const MAX_FACET_SLUGS_TO_CHECK = 40

export const facetIndexabilityServerFn = createServerFn({ method: "GET" })
  .validator((data: { collectionSlug?: string; slugs?: string[] }) => ({
    collectionSlug:
      typeof data.collectionSlug === "string" ? data.collectionSlug.slice(0, 100) : "",
    slugs: (Array.isArray(data.slugs) ? data.slugs : [])
      .filter((slug): slug is string => typeof slug === "string")
      .slice(0, MAX_FACET_SLUGS_TO_CHECK)
      .map((slug) => slug.slice(0, 200)),
  }))
  .handler(async ({ data }): Promise<boolean[]> => {
    const collection = getCollectionBySlug(data.collectionSlug)
    if (!collection || data.slugs.length === 0) {
      return data.slugs.map(() => false)
    }
    const [names, rows] = await Promise.all([
      loadCatalogFacetNames(),
      loadQualityFacetRows(),
    ])
    const collectionRows = filterFacetRowsForCollection(rows, collection)
    return data.slugs.map((slug) => {
      const segments = slug.split("/").filter(Boolean)
      const target = resolveCollectionFacetPath(segments, names)
      if (!target) return false
      return (
        countFacetRowsForResolved(collectionRows, collection, target) >=
        FACET_MIN_INDEX_TITLES
      )
    })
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
