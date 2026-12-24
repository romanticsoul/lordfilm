import { mkdir, readFile, rename, writeFile } from "node:fs/promises"
import path from "node:path"

import type { PoiskkinoQueryParams } from "@shared/api/poiskkino"

import { requestPoiskkino } from "@shared/api/poiskkino/client.server"

import type { FacetSitemapRow } from "../model/facet-index"

type RawFacetDoc = {
  slug?: string
  updatedAt?: string
  poster?: { url?: string | null } | null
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
    nextCursor?: string | null
  }
}

const PAGE_LIMIT = 250
const CACHE_TTL_MS = 60 * 60 * 1000
const DISK_CACHE_FILE = path.join(process.cwd(), ".cache", "facet-rows-v2.json")

const BASE_QUERY: PoiskkinoQueryParams = {
  limit: PAGE_LIMIT,
  sort: "-votes.kp",
  "rating.average": "6-10",
  "votes.kp": "1000-",
  fields: "slug,updatedAt,poster,type,year,isSeries,primaryStudio,genres,countries",
  include: "genres,countries",
}

let cache: { rows: FacetSitemapRow[]; expiresAt: number } | null = null
let pending: Promise<FacetSitemapRow[]> | null = null

async function fetchAllPages(
  cursor: string | undefined,
  docs: RawFacetDoc[],
): Promise<RawFacetDoc[]> {
  const query: PoiskkinoQueryParams = { ...BASE_QUERY }
  if (cursor) query.cursor = cursor

  const response = await requestPoiskkino<RawFacetListResponse>("/v1/movies", query)
  docs.push(...response.docs)

  const nextCursor = response.pagination.nextCursor
  if (!nextCursor || response.docs.length === 0) return docs
  return fetchAllPages(nextCursor, docs)
}

function mapRow(doc: RawFacetDoc): FacetSitemapRow {
  return {
    slug: doc.slug ?? "",
    updatedAt: doc.updatedAt,
    poster: doc.poster?.url ?? undefined,
    type: doc.type,
    year: doc.year,
    isSeries: Boolean(doc.isSeries),
    studio: doc.primaryStudio ?? null,
    genres: (doc.genres ?? []).map((genre) => genre.name),
    countries: (doc.countries ?? []).map((country) => country.name),
  }
}

async function loadRows(): Promise<FacetSitemapRow[]> {
  const docs = await fetchAllPages(undefined, [])
  return docs.map(mapRow).filter((row) => row.slug !== "")
}

type DiskCache = {
  rows: FacetSitemapRow[]
  expiresAt: number
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function isFacetRows(value: unknown): value is FacetSitemapRow[] {
  return Array.isArray(value)
}

async function readDiskCache(): Promise<DiskCache | null> {
  try {
    const raw = await readFile(DISK_CACHE_FILE, "utf8")
    const parsed: unknown = JSON.parse(raw)
    if (!isRecord(parsed)) return null
    const expiresAt = parsed.expiresAt
    const rows = parsed.rows
    if (typeof expiresAt !== "number" || expiresAt <= Date.now() || !isFacetRows(rows)) {
      return null
    }
    return { rows, expiresAt }
  } catch {
    return null
  }
}

async function writeDiskCache(cacheEntry: DiskCache): Promise<void> {
  try {
    await mkdir(path.dirname(DISK_CACHE_FILE), { recursive: true })
    const tempFile = `${DISK_CACHE_FILE}.${process.pid}.tmp`
    await writeFile(tempFile, JSON.stringify(cacheEntry), "utf8")
    await rename(tempFile, DISK_CACHE_FILE)
  } catch {
    // Дисковый кэш — необязательная оптимизация; ошибки записи игнорируем.
  }
}

// Компактные строки качественных тайтлов для sitemap и проверки facet-ссылок.
// Данные берутся из общего списка /v1/movies, без специальных API-эндпоинтов.
export function loadQualityFacetRows(): Promise<FacetSitemapRow[]> {
  const now = Date.now()
  if (cache && cache.expiresAt > now) return Promise.resolve(cache.rows)
  if (pending) return pending

  pending = (async () => {
    const diskCache = await readDiskCache()
    if (diskCache) {
      cache = diskCache
      return diskCache.rows
    }

    const rows = await loadRows()
    const cacheEntry = { rows, expiresAt: Date.now() + CACHE_TTL_MS }
    cache = cacheEntry
    await writeDiskCache(cacheEntry)
    return rows
  })().finally(() => {
    pending = null
  })

  return pending
}
