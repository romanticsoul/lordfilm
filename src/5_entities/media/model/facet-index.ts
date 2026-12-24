import type { GetMediaParams } from "./types"

import { COLLECTIONS, type MediaCollection } from "./collections"
import { YEAR_OPTIONS } from "./constants"
import {
  buildFacetMediaParams,
  createCountryFacetSlug,
  createGenreFacetSlug,
  FACET_MIN_INDEX_TITLES,
  isServiceFacetGenre,
  type ResolvedCollectionFacet,
} from "./facets"
import { buildCollectionFilterSegments, buildCollectionMediaParams } from "./query-params"
import { isMediaRegionSlug, type MediaRegionSlug, REGION_OPTIONS } from "./regions"

export type FacetSitemapRow = {
  slug: string
  updatedAt?: string
  poster?: string
  type: string
  year: number
  isSeries: boolean
  studio: string | null
  genres: string[]
  countries: string[]
}

type FacetPathFilters = {
  genre?: string | null
  year?: string | null
  region?: MediaRegionSlug | null
  country?: string | null
}

type YearBucket = {
  slug: string
  yearFrom?: number
  yearTo?: number
}

const KEY_SEPARATOR = "\u001f"

const YEAR_BUCKETS: YearBucket[] = []
for (const option of YEAR_OPTIONS) {
  if (option.value === "all") continue
  if (option.value === "before-1990") {
    YEAR_BUCKETS.push({ slug: option.value, yearTo: 1989 })
    continue
  }
  const [from, to] = option.value.split("-").map(Number)
  if (
    from !== undefined &&
    to !== undefined &&
    Number.isFinite(from) &&
    Number.isFinite(to)
  ) {
    YEAR_BUCKETS.push({ slug: option.value, yearFrom: from, yearTo: to })
  }
}

const REGION_SLUGS_BY_COUNTRY = new Map<string, string[]>()
for (const region of REGION_OPTIONS) {
  for (const country of region.countries) {
    const slugs = REGION_SLUGS_BY_COUNTRY.get(country)
    if (slugs) slugs.push(region.value)
    else REGION_SLUGS_BY_COUNTRY.set(country, [region.value])
  }
}

function isIndexable(count: number) {
  return count >= FACET_MIN_INDEX_TITLES
}

export function matchesFacetRow(row: FacetSitemapRow, params: GetMediaParams): boolean {
  if (params.types?.length && !params.types.some((type) => type === row.type)) {
    return false
  }
  if (
    params.requiredGenres?.length &&
    !params.requiredGenres.every((genre) => row.genres.includes(genre))
  ) {
    return false
  }
  if (
    params.genres?.length &&
    !params.genres.some((genre) => row.genres.includes(genre))
  ) {
    return false
  }
  if (
    params.excludeGenres?.length &&
    params.excludeGenres.some((genre) => row.genres.includes(genre))
  ) {
    return false
  }
  if (
    params.countries?.length &&
    !params.countries.some((country) => row.countries.includes(country))
  ) {
    return false
  }
  if (
    params.excludeCountries?.length &&
    params.excludeCountries.some((country) => row.countries.includes(country))
  ) {
    return false
  }
  if (params.studios?.length && !(row.studio && params.studios.includes(row.studio))) {
    return false
  }
  if (params.isSeries !== undefined && row.isSeries !== params.isSeries) return false
  if (params.yearFrom !== undefined && row.year < params.yearFrom) return false
  if (params.yearTo !== undefined && row.year > params.yearTo) return false
  return true
}

export function filterFacetRowsForCollection(
  rows: FacetSitemapRow[],
  collection: MediaCollection,
): FacetSitemapRow[] {
  const baseParams = buildCollectionMediaParams(collection)
  return rows.filter((row) => matchesFacetRow(row, baseParams))
}

export function countFacetRowsForResolved(
  rows: FacetSitemapRow[],
  collection: MediaCollection,
  resolved: ResolvedCollectionFacet,
): number {
  const params = buildFacetMediaParams(collection, resolved)
  let count = 0
  for (const row of rows) {
    if (matchesFacetRow(row, params)) count += 1
  }
  return count
}

function increment(counter: Map<string, number>, key: string) {
  counter.set(key, (counter.get(key) ?? 0) + 1)
}

function matchesYearBucket(row: FacetSitemapRow, bucket: YearBucket) {
  if (bucket.yearFrom !== undefined && row.year < bucket.yearFrom) return false
  if (bucket.yearTo !== undefined && row.year > bucket.yearTo) return false
  return true
}

function addFacetPath(
  paths: Set<string>,
  collection: MediaCollection,
  filters: FacetPathFilters,
) {
  const segments = buildCollectionFilterSegments(filters)
  if (segments.length === 0) return
  paths.add(`/${collection.slug}/${segments.join("/")}`)
}

function collectCollectionFacetPaths(
  collection: MediaCollection,
  rows: FacetSitemapRow[],
  paths: Set<string>,
) {
  const genreCounts = new Map<string, number>()
  const singleYearCounts = new Map<string, number>()
  const yearBucketCounts = new Map<string, number>()
  const countryCounts = new Map<string, number>()
  const regionCounts = new Map<string, number>()

  const genreYearCounts = new Map<string, number>()
  const genreRegionCounts = new Map<string, number>()
  const yearRegionCounts = new Map<string, number>()
  const genreYearRegionCounts = new Map<string, number>()
  const genreCountryCounts = new Map<string, number>()
  const yearCountryCounts = new Map<string, number>()
  const genreYearCountryCounts = new Map<string, number>()

  for (const row of rows) {
    const genres = new Set(row.genres.filter((genre) => !isServiceFacetGenre(genre)))
    const countries = new Set(row.countries)
    const regions = new Set<string>()
    for (const country of countries) {
      for (const regionSlug of REGION_SLUGS_BY_COUNTRY.get(country) ?? []) {
        regions.add(regionSlug)
      }
    }
    const buckets = YEAR_BUCKETS.filter((bucket) => matchesYearBucket(row, bucket))

    increment(singleYearCounts, String(row.year))

    for (const genre of genres) {
      increment(genreCounts, genre)
      for (const bucket of buckets) {
        increment(genreYearCounts, `${genre}${KEY_SEPARATOR}${bucket.slug}`)
        for (const regionSlug of regions) {
          increment(
            genreYearRegionCounts,
            `${genre}${KEY_SEPARATOR}${bucket.slug}${KEY_SEPARATOR}${regionSlug}`,
          )
        }
        for (const country of countries) {
          increment(
            genreYearCountryCounts,
            `${genre}${KEY_SEPARATOR}${bucket.slug}${KEY_SEPARATOR}${country}`,
          )
        }
      }
      for (const regionSlug of regions) {
        increment(genreRegionCounts, `${genre}${KEY_SEPARATOR}${regionSlug}`)
      }
      for (const country of countries) {
        increment(genreCountryCounts, `${genre}${KEY_SEPARATOR}${country}`)
      }
    }

    for (const bucket of buckets) {
      increment(yearBucketCounts, bucket.slug)
      for (const regionSlug of regions) {
        increment(yearRegionCounts, `${bucket.slug}${KEY_SEPARATOR}${regionSlug}`)
      }
      for (const country of countries) {
        increment(yearCountryCounts, `${bucket.slug}${KEY_SEPARATOR}${country}`)
      }
    }

    for (const regionSlug of regions) increment(regionCounts, regionSlug)
    for (const country of countries) increment(countryCounts, country)
  }

  const genreSlugs = new Map<string, string>()
  const getGenreSlug = (name: string) => {
    let slug = genreSlugs.get(name)
    if (!slug) {
      slug = createGenreFacetSlug(name)
      genreSlugs.set(name, slug)
    }
    return slug
  }

  const countrySlugs = new Map<string, string>()
  const getCountrySlug = (name: string) => {
    let slug = countrySlugs.get(name)
    if (!slug) {
      slug = createCountryFacetSlug(name)
      countrySlugs.set(name, slug)
    }
    return slug
  }

  for (const [genre, count] of genreCounts) {
    if (isIndexable(count))
      addFacetPath(paths, collection, { genre: getGenreSlug(genre) })
  }
  for (const [year, count] of singleYearCounts) {
    if (isIndexable(count)) addFacetPath(paths, collection, { year })
  }
  for (const [year, count] of yearBucketCounts) {
    if (isIndexable(count)) addFacetPath(paths, collection, { year })
  }
  for (const [region, count] of regionCounts) {
    if (isIndexable(count) && isMediaRegionSlug(region)) {
      addFacetPath(paths, collection, { region })
    }
  }
  for (const [country, count] of countryCounts) {
    if (isIndexable(count))
      addFacetPath(paths, collection, { country: getCountrySlug(country) })
  }

  for (const [key, count] of genreYearCounts) {
    if (!isIndexable(count)) continue
    const [genre, year] = key.split(KEY_SEPARATOR)
    if (!genre || !year) continue
    addFacetPath(paths, collection, { genre: getGenreSlug(genre), year })
  }
  for (const [key, count] of genreRegionCounts) {
    if (!isIndexable(count)) continue
    const [genre, region] = key.split(KEY_SEPARATOR)
    if (!genre || !isMediaRegionSlug(region)) continue
    addFacetPath(paths, collection, {
      genre: getGenreSlug(genre),
      region,
    })
  }
  for (const [key, count] of yearRegionCounts) {
    if (!isIndexable(count)) continue
    const [year, region] = key.split(KEY_SEPARATOR)
    if (!year || !isMediaRegionSlug(region)) continue
    addFacetPath(paths, collection, {
      year,
      region,
    })
  }
  for (const [key, count] of genreYearRegionCounts) {
    if (!isIndexable(count)) continue
    const [genre, year, region] = key.split(KEY_SEPARATOR)
    if (!genre || !year || !isMediaRegionSlug(region)) continue
    addFacetPath(paths, collection, {
      genre: getGenreSlug(genre),
      year,
      region,
    })
  }
  for (const [key, count] of genreCountryCounts) {
    if (!isIndexable(count)) continue
    const [genre, country] = key.split(KEY_SEPARATOR)
    if (!genre || !country) continue
    addFacetPath(paths, collection, {
      genre: getGenreSlug(genre),
      country: getCountrySlug(country),
    })
  }
  for (const [key, count] of yearCountryCounts) {
    if (!isIndexable(count)) continue
    const [year, country] = key.split(KEY_SEPARATOR)
    if (!year || !country) continue
    addFacetPath(paths, collection, {
      year,
      country: getCountrySlug(country),
    })
  }
  for (const [key, count] of genreYearCountryCounts) {
    if (!isIndexable(count)) continue
    const [genre, year, country] = key.split(KEY_SEPARATOR)
    if (!genre || !year || !country) continue
    addFacetPath(paths, collection, {
      genre: getGenreSlug(genre),
      year,
      country: getCountrySlug(country),
    })
  }
}

export function buildFacetSitemapPaths(
  rows: FacetSitemapRow[],
  collections: MediaCollection[] = COLLECTIONS,
): string[] {
  const paths = new Set<string>()

  for (const collection of collections) {
    if (collection.parentSlug !== null) continue
    const collectionRows = filterFacetRowsForCollection(rows, collection)
    if (collectionRows.length === 0) continue
    collectCollectionFacetPaths(collection, collectionRows, paths)
  }

  return [...paths].toSorted()
}
