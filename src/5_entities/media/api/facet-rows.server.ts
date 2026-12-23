import type { PoiskkinoQueryParams } from "@shared/api/poiskkino"

import { requestPoiskkino } from "@shared/api/poiskkino/client.server"

import type { FacetSitemapRow } from "../model/facet-index"

type RawFacetDoc = {
  type: string
  year: number
  isSeries?: boolean
  primaryStudio?: string | null
  genres?: Array<{ name: string }> | null
  countries?: Array<{ name: string }> | null
}

type RawFacetListResponse = {
  docs: RawFacetDoc[]
  pagination: {
    pages?: number | null
  }
}

const PAGE_LIMIT = 250
const CACHE_TTL_MS = 60 * 60 * 1000

const BASE_QUERY: PoiskkinoQueryParams = {
  limit: PAGE_LIMIT,
  "rating.average": "7-10",
  "votes.kp": "1000-",
  fields: "type,year,isSeries,primaryStudio,genres,countries",
  include: "genres,countries",
}

let cache: { rows: FacetSitemapRow[]; expiresAt: number } | null = null
let pending: Promise<FacetSitemapRow[]> | null = null

function fetchPage(page: number) {
  return requestPoiskkino<RawFacetListResponse>("/v1/movies", {
    ...BASE_QUERY,
    page,
  })
}

function mapRow(doc: RawFacetDoc): FacetSitemapRow {
  return {
    type: doc.type,
    year: doc.year,
    isSeries: Boolean(doc.isSeries),
    studio: doc.primaryStudio ?? null,
    genres: (doc.genres ?? []).map((genre) => genre.name),
    countries: (doc.countries ?? []).map((country) => country.name),
  }
}

async function loadRows(): Promise<FacetSitemapRow[]> {
  const first = await fetchPage(1)
  const pages = Math.max(1, first.pagination.pages ?? 1)
  const rest =
    pages > 1
      ? await Promise.all(
          Array.from({ length: pages - 1 }, (_, index) => fetchPage(index + 2)),
        )
      : []

  return [first, ...rest].flatMap((response) => response.docs.map(mapRow))
}

// Компактные строки качественных тайтлов для sitemap и проверки facet-ссылок.
// Данные берутся из общего списка /v1/movies, без специальных API-эндпоинтов.
export function loadQualityFacetRows(): Promise<FacetSitemapRow[]> {
  const now = Date.now()
  if (cache && cache.expiresAt > now) return Promise.resolve(cache.rows)
  if (pending) return pending

  pending = loadRows()
    .then((rows) => {
      cache = { rows, expiresAt: Date.now() + CACHE_TTL_MS }
      return rows
    })
    .finally(() => {
      pending = null
    })

  return pending
}
