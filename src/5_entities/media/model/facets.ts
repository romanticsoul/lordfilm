import { pluralize } from "@shared/lib/pluralize"
import { slugifyTitle } from "@shared/lib/slug"

import type { MediaCollection } from "./collections"
import type { FacetQueryParams } from "./query-params"
import type { GetMediaParams } from "./types"

import {
  MEDIA_PAGE_SIZE,
  QUALITY_FILTERS,
  TYPE_LABEL_PLURAL,
  YEAR_OPTIONS,
} from "./constants"
import {
  buildCollectionFilterSegments,
  resolveRegionCountryFilters,
} from "./query-params"
import { type MediaRegionSlug, REGION_OPTIONS } from "./regions"

export type CatalogFacetNames = {
  genres: string[]
  countries: string[]
  yearMin: number
  yearMax: number
}

export const FACET_MIN_INDEX_TITLES = 6

export type RelatedFacetLink = {
  label: string
  slug: string
}

export type DynamicFacetFilters = {
  genre: string | null
  year: string | null
  region: MediaRegionSlug | null
  country: string | null
}

export type ResolvedYearFilter = {
  slug: string
  yearFrom?: number
  yearTo?: number
  headingLabel: string
  breadcrumbLabel: string
  fallbackLabel?: string
}

export type ResolvedFiltersFacet = {
  kind: "filters"
  filters: DynamicFacetFilters
  genreName: string | null
  yearFilter: ResolvedYearFilter | null
  region: (typeof REGION_OPTIONS)[number] | null
  country: string | null
  countrySlug: string | null
  segments: string[]
}

export type ResolvedCollectionFacet = ResolvedFiltersFacet

export type FacetSeo = {
  heading: string
  description: string
  title: string
  canonicalPath: string
  breadcrumbLabel: string
}

const YEAR_FACET_RE = /^\d{4}$/

const GENRE_PLURAL: Record<string, string> = {
  боевик: "Боевики",
  биография: "Биографические фильмы",
  вестерн: "Вестерны",
  военный: "Военные фильмы",
  детектив: "Детективы",
  детский: "Детские фильмы",
  "для взрослых": "Для взрослых",
  документальный: "Документальные фильмы",
  драма: "Драмы",
  игра: "Игровые шоу",
  история: "Исторические фильмы",
  комедия: "Комедии",
  концерт: "Концерты",
  короткометражка: "Короткометражки",
  криминал: "Криминальные фильмы",
  мелодрама: "Мелодрамы",
  музыка: "Музыкальные фильмы",
  мультфильм: "Мультфильмы",
  мюзикл: "Мюзиклы",
  новости: "Новости",
  приключения: "Приключения",
  "реальное ТВ": "Реальное ТВ",
  семейный: "Семейные фильмы",
  спорт: "Спортивные фильмы",
  "ток-шоу": "Ток-шоу",
  триллер: "Триллеры",
  ужасы: "Ужасы",
  фантастика: "Фантастика",
  "фильм-нуар": "Фильмы-нуар",
  фэнтези: "Фэнтези",
  церемония: "Церемонии",
}

const COUNTRY_GENITIVE: Record<string, string> = {
  США: "США",
  Великобритания: "Великобритании",
  Франция: "Франции",
  Япония: "Японии",
  Россия: "России",
  Канада: "Канады",
  Германия: "Германии",
  "Корея Южная": "Южной Кореи",
  Италия: "Италии",
  Испания: "Испании",
  Индия: "Индии",
  Китай: "Китая",
  Австралия: "Австралии",
  Бельгия: "Бельгии",
  Швеция: "Швеции",
  Гонконг: "Гонконга",
  Дания: "Дании",
  Нидерланды: "Нидерландов",
  Ирландия: "Ирландии",
  Польша: "Польши",
  Турция: "Турции",
  Мексика: "Мексики",
  Норвегия: "Норвегии",
  Украина: "Украины",
  Швейцария: "Швейцарии",
  Чехия: "Чехии",
  Аргентина: "Аргентины",
  СССР: "СССР",
  Австрия: "Австрии",
  Финляндия: "Финляндии",
  Венгрия: "Венгрии",
  Бразилия: "Бразилии",
  Таиланд: "Таиланда",
  Тайвань: "Тайваня",
  "Новая Зеландия": "Новой Зеландии",
  Люксембург: "Люксембурга",
  Израиль: "Израиля",
  ЮАР: "ЮАР",
  Румыния: "Румынии",
  Казахстан: "Казахстана",
  Беларусь: "Беларуси",
  Азербайджан: "Азербайджана",
  Грузия: "Грузии",
  Армения: "Армении",
  Узбекистан: "Узбекистана",
  Латвия: "Латвии",
  Литва: "Литвы",
  Эстония: "Эстонии",
  Молдова: "Молдовы",
  Киргизия: "Киргизии",
  Таджикистан: "Таджикистана",
  Туркменистан: "Туркменистана",
}

const COUNTRY_DISPLAY: Record<string, string> = {
  "Корея Южная": "Южная Корея",
  Беларусь: "Беларусь",
}

function capitalize(value: string) {
  return value.length > 0 ? value[0].toLocaleUpperCase("ru") + value.slice(1) : value
}

function getGenreKey(genre: string) {
  return genre.toLocaleLowerCase("ru")
}

function getGenreTitle(genre: string) {
  const key = getGenreKey(genre)
  return GENRE_PLURAL[key] ?? capitalize(genre)
}

function getCountryLabel(country: string) {
  return COUNTRY_DISPLAY[country] ?? country
}

function getCountryFrom(country: string) {
  const genitive = COUNTRY_GENITIVE[country]
  return genitive ? `из ${genitive}` : `из страны «${country}»`
}

export function createGenreFacetSlug(genre: string) {
  return slugifyTitle(genre)
}

export function createCountryFacetSlug(country: string) {
  return slugifyTitle(country)
}

function resolveYearFilterSlug(
  slug: string,
  names: CatalogFacetNames,
): ResolvedYearFilter | null {
  if (YEAR_FACET_RE.test(slug)) {
    const year = Number(slug)
    if (year < names.yearMin || year > names.yearMax) return null
    return {
      slug,
      yearFrom: year,
      yearTo: year,
      headingLabel: `${year} года`,
      breadcrumbLabel: `${year} год`,
      fallbackLabel: String(year),
    }
  }

  const option = YEAR_OPTIONS.find((item) => item.value === slug && item.value !== "all")
  if (!option) return null

  if (slug === "before-1990") {
    return {
      slug,
      yearTo: 1989,
      headingLabel: "до 1990 года",
      breadcrumbLabel: "до 1990",
    }
  }

  const match = /^(\d{4})-(\d{4})$/.exec(slug)
  if (!match) return null
  const from = Number(match[1])
  const to = Number(match[2])
  if (!Number.isFinite(from) || !Number.isFinite(to) || from > to) return null

  return {
    slug,
    yearFrom: from,
    yearTo: to,
    headingLabel: `${from}–${to} годов`,
    breadcrumbLabel: `${from}–${to}`,
  }
}

export function resolveCollectionFacetPath(
  rawSegments: string[],
  names: CatalogFacetNames,
): ResolvedCollectionFacet | null {
  const segments = rawSegments
    .map((segment) => segment.trim().toLocaleLowerCase("ru"))
    .filter(Boolean)
  if (segments.length === 0 || segments.length > 3) return null

  let genreName: string | null = null
  let yearFilter: ResolvedYearFilter | null = null
  let region: (typeof REGION_OPTIONS)[number] | null = null
  let country: string | null = null

  for (const slug of segments) {
    const matchedGenre = names.genres.find((name) => createGenreFacetSlug(name) === slug)
    if (matchedGenre) {
      if (genreName) return null
      genreName = matchedGenre
      continue
    }

    const matchedYear = resolveYearFilterSlug(slug, names)
    if (matchedYear) {
      if (yearFilter) return null
      yearFilter = matchedYear
      continue
    }

    const matchedRegion = REGION_OPTIONS.find((item) => item.value === slug)
    if (matchedRegion) {
      if (region || country) return null
      region = matchedRegion
      continue
    }

    const matchedCountry = names.countries.find(
      (name) => createCountryFacetSlug(name) === slug,
    )
    if (matchedCountry) {
      if (region || country) return null
      country = matchedCountry
      continue
    }

    return null
  }

  if (!genreName && !yearFilter && !region && !country) return null

  const genreSlug = genreName ? createGenreFacetSlug(genreName) : null
  const countrySlug = country ? createCountryFacetSlug(country) : null
  const canonicalSegments = buildCollectionFilterSegments({
    genre: genreSlug,
    year: yearFilter?.slug ?? null,
    region: region?.value ?? null,
    country: countrySlug,
  })

  return {
    kind: "filters",
    filters: {
      genre: genreSlug,
      year: yearFilter?.slug ?? null,
      region: region?.value ?? null,
      country: countrySlug,
    },
    genreName,
    yearFilter,
    region,
    country,
    countrySlug,
    segments: canonicalSegments,
  }
}

function getFacetHeading(
  collection: MediaCollection,
  resolved: ResolvedFiltersFacet,
): string {
  const typeLabel = TYPE_LABEL_PLURAL[collection.type]
  const subject = resolved.genreName
    ? collection.type === "movie"
      ? getGenreTitle(resolved.genreName)
      : `${typeLabel} в жанре «${resolved.genreName.toLocaleLowerCase("ru")}»`
    : typeLabel

  const parts = [subject]
  if (resolved.yearFilter) parts.push(resolved.yearFilter.headingLabel)
  if (resolved.region) {
    parts.push(`из ${resolved.region.genitive}`)
  } else if (resolved.country) {
    parts.push(getCountryFrom(resolved.country))
  }
  return `${parts.join(" ")} смотреть онлайн`
}

function getFacetBreadcrumbLabel(
  collection: MediaCollection,
  resolved: ResolvedFiltersFacet,
): string {
  const parts: string[] = []
  if (resolved.genreName) {
    parts.push(
      collection.type === "movie"
        ? getGenreTitle(resolved.genreName)
        : capitalize(resolved.genreName),
    )
  }
  if (resolved.yearFilter) parts.push(resolved.yearFilter.breadcrumbLabel)
  if (resolved.region) parts.push(resolved.region.label)
  else if (resolved.country) parts.push(getCountryLabel(resolved.country))
  return parts.join(" · ")
}

export function buildFacetMediaParams(
  collection: MediaCollection,
  resolved: ResolvedCollectionFacet,
  query: FacetQueryParams = { sort: "default", page: 1 },
): GetMediaParams {
  const base: GetMediaParams = {
    ...QUALITY_FILTERS,
    types: collection.filters.types,
    ...(collection.filters.genres?.length
      ? { requiredGenres: [...collection.filters.genres] }
      : {}),
    ...(collection.filters.excludeGenres?.length
      ? { excludeGenres: [...collection.filters.excludeGenres] }
      : {}),
    ...(collection.filters.studios?.length
      ? { studios: [...collection.filters.studios] }
      : {}),
    ...(collection.filters.isSeries !== undefined
      ? { isSeries: collection.filters.isSeries }
      : {}),
    sort: query.sort,
    page: query.page,
    limit: MEDIA_PAGE_SIZE,
  }

  const countryFilters: Pick<GetMediaParams, "countries" | "excludeCountries"> =
    resolved.country
      ? (() => {
          const baseCountries = collection.filters.countries ?? []
          const baseExclude = collection.filters.excludeCountries ?? []
          const impossible =
            (baseCountries.length > 0 &&
              !baseCountries.includes(resolved.country ?? "")) ||
            baseExclude.includes(resolved.country ?? "")
          const excludeCountries = impossible
            ? [...new Set([...baseExclude, resolved.country ?? ""])]
            : baseExclude
          return {
            countries: [resolved.country],
            ...(excludeCountries.length > 0 ? { excludeCountries } : {}),
          }
        })()
      : resolveRegionCountryFilters(collection, resolved.region?.value ?? null)
  const genreNames = [
    ...(collection.filters.genres ?? []),
    ...(resolved.genreName ? [resolved.genreName] : []),
  ]

  return {
    ...base,
    ...(genreNames.length > 0 ? { requiredGenres: [...new Set(genreNames)] } : {}),
    ...countryFilters,
    ...(resolved.yearFilter?.yearFrom !== undefined
      ? { yearFrom: resolved.yearFilter.yearFrom }
      : {}),
    ...(resolved.yearFilter?.yearTo !== undefined
      ? { yearTo: resolved.yearFilter.yearTo }
      : {}),
  }
}

const RELATED_GENRE_NAMES = [
  "боевик",
  "драма",
  "комедия",
  "триллер",
  "фантастика",
  "фэнтези",
  "ужасы",
  "мелодрама",
  "приключения",
  "детектив",
]

const RELATED_COUNTRY_NAMES = [
  "США",
  "Великобритания",
  "Россия",
  "Франция",
  "Япония",
  "Германия",
  "Италия",
  "Испания",
  "Корея Южная",
  "Турция",
]

export function buildRelatedFacets(
  resolved: ResolvedCollectionFacet,
  names: CatalogFacetNames,
): RelatedFacetLink[] {
  const place = resolved.region?.value ?? resolved.countrySlug ?? null

  if (resolved.country) {
    return RELATED_COUNTRY_NAMES.filter(
      (name) => name !== resolved.country && names.countries.includes(name),
    ).map((name) => ({
      label: getCountryLabel(name),
      slug: buildCollectionFilterSegments({
        genre: resolved.filters.genre,
        year: resolved.filters.year,
        country: createCountryFacetSlug(name),
      }).join("/"),
    }))
  }

  if (resolved.genreName) {
    return RELATED_GENRE_NAMES.filter(
      (name) => name !== resolved.genreName && names.genres.includes(name),
    ).map((name) => ({
      label: getGenreTitle(name),
      slug: buildCollectionFilterSegments({
        genre: createGenreFacetSlug(name),
        year: resolved.filters.year,
        region: resolved.region?.value ?? null,
      }).join("/"),
    }))
  }

  const currentYear = resolved.filters.year
  return YEAR_OPTIONS.filter(
    (item) => item.value !== "all" && item.value !== currentYear,
  ).map((item) => ({
    label: item.label,
    slug: buildCollectionFilterSegments({
      year: item.value,
      region: resolved.region?.value ?? null,
      country: place && !resolved.region ? resolved.countrySlug : null,
    }).join("/"),
  }))
}

export function buildFacetSeo(
  collection: MediaCollection,
  resolved: ResolvedCollectionFacet,
  totalCount: number,
  page = 1,
  sampleTitle?: string,
): FacetSeo {
  const typeLabel = TYPE_LABEL_PLURAL[collection.type]
  const typeWord = typeLabel.toLocaleLowerCase("ru")
  const breadcrumbLabel = getFacetBreadcrumbLabel(collection, resolved)
  const heading = getFacetHeading(collection, resolved)

  const countLabel = `${totalCount} ${pluralize(totalCount, ["тайтл", "тайтла", "тайтлов"])}`
  const sample = sampleTitle ? ` В подборке — «${sampleTitle}» и другие тайтлы.` : ""
  const description = `${heading} — ${countLabel} со средним рейтингом LORDFILM.${sample} Только качественные ${typeWord} в хорошем качестве на LORDFILM.`
  const title =
    page > 1 ? `${heading} — страница ${page} — LORDFILM` : `${heading} — LORDFILM`
  const canonicalPath = `/${collection.slug}/${resolved.segments.join("/")}${page > 1 ? `?p=${page}` : ""}`

  return { heading, description, title, canonicalPath, breadcrumbLabel }
}
