import { requestPoiskkino } from "@shared/api/poiskkino/client.server"
import { SITE_URL } from "@shared/config/site"
import { createPersonSlug } from "@shared/lib/slug"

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

type SitemapPersonDoc = {
  id?: number
  name?: string
}

type SitemapEntriesResponse<T = SitemapMovieDoc> = {
  docs: T[]
}

type SitemapEntry = {
  loc: string
  lastmod?: string
}

const SITEMAP_CACHE_TTL_MS = 60 * 60 * 1000
const PERSON_SITEMAP_CHUNK_SIZE = 45_000

const ROOT_COLLECTIONS = COLLECTIONS.filter(
  (collection) => collection.parentSlug === null,
)

const xmlCache = new Map<string, { xml: string; expiresAt: number }>()
const xmlPending = new Map<string, Promise<string>>()

let personEntriesCache: { entries: SitemapEntry[]; expiresAt: number } | null = null
let personEntriesPromise: Promise<SitemapEntry[]> | null = null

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

function renderUrlset(entries: SitemapEntry[]) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.map(renderEntry).join("\n")}\n</urlset>\n`
}

function renderSitemapIndex(locs: string[]) {
  const entries = locs
    .map((loc) => `<sitemap><loc>${escapeXml(loc)}</loc></sitemap>`)
    .join("\n")
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</sitemapindex>\n`
}

function getCachedXml(key: string, loader: () => Promise<string>): Promise<string> {
  const now = Date.now()
  const cached = xmlCache.get(key)
  if (cached && cached.expiresAt > now) return Promise.resolve(cached.xml)

  const pending = xmlPending.get(key)
  if (pending) return pending

  const promise = loader()
    .then((xml) => {
      xmlCache.set(key, { xml, expiresAt: Date.now() + SITEMAP_CACHE_TTL_MS })
      return xml
    })
    .finally(() => {
      xmlPending.delete(key)
    })

  xmlPending.set(key, promise)
  return promise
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

async function loadTitleEntries(): Promise<SitemapEntry[]> {
  const response = await requestPoiskkino<SitemapEntriesResponse>("/v1/sitemap/titles")
  const entries = new Map<string, SitemapEntry>()

  for (const doc of response.docs) {
    if (!doc.slug) continue
    const lastmod = toLastmod(doc.updatedAt)
    const watchLoc = `${SITE_URL}/watch/${doc.slug}`
    entries.set(watchLoc, { loc: watchLoc, lastmod })

    const peopleLoc = `${watchLoc}/people`
    entries.set(peopleLoc, { loc: peopleLoc, lastmod })
  }

  return [...entries.values()]
}

async function loadPersonEntries(): Promise<SitemapEntry[]> {
  const now = Date.now()
  if (personEntriesCache && personEntriesCache.expiresAt > now) {
    return personEntriesCache.entries
  }
  if (personEntriesPromise) return personEntriesPromise

  personEntriesPromise = (async () => {
    const response =
      await requestPoiskkino<SitemapEntriesResponse<SitemapPersonDoc>>(
        "/v1/sitemap/persons",
      )
    const entries = response.docs.flatMap((doc) => {
      if (!doc.id || !doc.name) return []
      return [{ loc: `${SITE_URL}/person/${createPersonSlug(doc.id, doc.name)}` }]
    })
    personEntriesCache = {
      entries,
      expiresAt: Date.now() + SITEMAP_CACHE_TTL_MS,
    }
    return entries
  })().finally(() => {
    personEntriesPromise = null
  })

  return personEntriesPromise
}

async function generateMainXml(): Promise<string> {
  const urls = new Set<string>([
    `${SITE_URL}/search`,
    ...COLLECTIONS.map((collection) => `${SITE_URL}/${collection.slug}`),
  ])
  await loadFacetEntries(urls)

  return renderUrlset([...urls].toSorted().map((loc) => ({ loc })))
}

async function generateTitlesXml(): Promise<string> {
  return renderUrlset(await loadTitleEntries())
}

async function generatePersonsXml(page: number): Promise<string> {
  const persons = await loadPersonEntries()
  const start = (page - 1) * PERSON_SITEMAP_CHUNK_SIZE
  return renderUrlset(persons.slice(start, start + PERSON_SITEMAP_CHUNK_SIZE))
}

async function generateIndexXml(): Promise<string> {
  const persons = await loadPersonEntries()
  const personPages = Math.ceil(persons.length / PERSON_SITEMAP_CHUNK_SIZE)

  const locs = [
    `${SITE_URL}/sitemap.xml?section=main`,
    `${SITE_URL}/sitemap.xml?section=titles`,
    ...Array.from(
      { length: personPages },
      (_, index) => `${SITE_URL}/sitemap.xml?section=persons&page=${index + 1}`,
    ),
  ]

  return renderSitemapIndex(locs)
}

export async function getSitemapXml(
  options: { section?: string | null; page?: number } = {},
): Promise<string | null> {
  const section = options.section?.trim()

  if (!section) {
    return getCachedXml("index", generateIndexXml)
  }

  if (section === "main") {
    return getCachedXml("main", generateMainXml)
  }

  if (section === "titles") {
    return getCachedXml("titles", generateTitlesXml)
  }

  if (section === "persons") {
    const page = options.page ?? 1
    if (!Number.isInteger(page) || page < 1) return null

    const persons = await loadPersonEntries()
    const totalPages = Math.ceil(persons.length / PERSON_SITEMAP_CHUNK_SIZE)
    if (page > totalPages) return null

    return getCachedXml(`persons-${page}`, () => generatePersonsXml(page))
  }

  return null
}
