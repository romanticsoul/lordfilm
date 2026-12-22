import { requestPoiskkino } from "@shared/api/poiskkino/client.server"
import { SITE_URL } from "@shared/config/site"

import { COLLECTIONS, type MediaCollection } from "../model/collections"
import {
  createCountryFacetSlug,
  createGenreFacetSlug,
  FACET_MIN_INDEX_TITLES,
} from "../model/facets"

type FacetCountRow = {
  type: string
  value: string
  count: number
}

type FacetCountsResponse = {
  genres: FacetCountRow[]
  countries: FacetCountRow[]
  years: FacetCountRow[]
}

type SitemapMovieDoc = {
  slug?: string
  updatedAt?: string
}

type SitemapEntriesResponse = {
  docs: SitemapMovieDoc[]
}

type SitemapEntry = {
  loc: string
  lastmod?: string
}

const SITEMAP_CACHE_TTL_MS = 60 * 60 * 1000

const ROOT_COLLECTIONS = COLLECTIONS.filter(
  (collection) => collection.parentSlug === null,
)

let sitemapCache: { xml: string; expiresAt: number } | null = null
let sitemapPromise: Promise<string> | null = null

function escapeXml(value: string) {
  return value.replace(/[<>&'"]/g, (char) => {
    switch (char) {
      case "<":
        return "&lt;"
      case ">":
        return "&gt;"
      case "&":
        return "&amp;"
      case "'":
        return "&apos;"
      case '"':
        return "&quot;"
      default:
        return char
    }
  })
}

function toLastmod(value: string | undefined): string | undefined {
  if (!value) return undefined
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(value)
  return match?.[1]
}

function renderEntry({ loc, lastmod }: SitemapEntry) {
  const lastmodXml = lastmod ? `<lastmod>${lastmod}</lastmod>` : ""
  return `<url><loc>${escapeXml(loc)}</loc>${lastmodXml}</url>`
}

function addFacetEntries(
  entries: Set<string>,
  rows: FacetCountRow[],
  rootByType: Map<string, MediaCollection>,
  toSlug: (value: string) => string,
) {
  for (const row of rows) {
    if (row.count < FACET_MIN_INDEX_TITLES) continue
    const collection = rootByType.get(row.type)
    if (!collection) continue
    entries.add(`${SITE_URL}/${collection.slug}/${toSlug(row.value)}`)
  }
}

async function loadFacetEntries(entries: Set<string>) {
  const counts = await requestPoiskkino<FacetCountsResponse>("/v1/facets/counts")
  const rootByType = new Map<string, MediaCollection>(
    ROOT_COLLECTIONS.map((collection) => [collection.type, collection]),
  )

  addFacetEntries(entries, counts.genres, rootByType, createGenreFacetSlug)
  addFacetEntries(entries, counts.countries, rootByType, createCountryFacetSlug)
  addFacetEntries(entries, counts.years, rootByType, (value) => value)
}

async function loadMovieEntries(): Promise<SitemapEntry[]> {
  const response = await requestPoiskkino<SitemapEntriesResponse>("/v1/sitemap/titles")
  const entries = new Map<string, SitemapEntry>()

  for (const doc of response.docs) {
    if (!doc.slug) continue
    const loc = `${SITE_URL}/watch/${doc.slug}`
    entries.set(loc, { loc, lastmod: toLastmod(doc.updatedAt) })
  }

  return [...entries.values()]
}

async function generateSitemapXml(): Promise<string> {
  const urls = new Set<string>([
    `${SITE_URL}/search`,
    ...COLLECTIONS.map((collection) => `${SITE_URL}/${collection.slug}`),
  ])
  await loadFacetEntries(urls)

  const movieEntries = await loadMovieEntries()
  const facetUrls = [...urls].toSorted()
  const xmlEntries = [
    ...facetUrls.map((loc) => renderEntry({ loc })),
    ...movieEntries.map((entry) => renderEntry(entry)),
  ]

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xmlEntries.join("\n")}\n</urlset>\n`
}

export function getSitemapXml(): Promise<string> {
  const now = Date.now()
  if (sitemapCache && sitemapCache.expiresAt > now) {
    return Promise.resolve(sitemapCache.xml)
  }

  if (!sitemapPromise) {
    sitemapPromise = generateSitemapXml()
      .then((xml) => {
        sitemapCache = { xml, expiresAt: Date.now() + SITEMAP_CACHE_TTL_MS }
        return xml
      })
      .finally(() => {
        sitemapPromise = null
      })
  }

  return sitemapPromise
}
