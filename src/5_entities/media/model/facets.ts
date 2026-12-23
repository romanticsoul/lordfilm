import { pluralize } from "@shared/lib/pluralize"
import { slugifyTitle } from "@shared/lib/slug"

import type { MediaCollection } from "./collections"
import type { FacetQueryParams } from "./query-params"
import type { GetMediaParams } from "./types"

import { MEDIA_PAGE_SIZE, QUALITY_FILTERS, TYPE_LABEL_PLURAL } from "./constants"
import { getYearRange } from "./query-params"
import { getRegionBySlug } from "./regions"

export type CatalogFacetNames = {
  genres: string[]
  countries: string[]
  yearMin: number
  yearMax: number
}

export const FACET_MIN_INDEX_TITLES = 6

export type RelatedFacetLink = {
  label: string
  facet: MediaFacet
}

export type MediaFacet =
  | { kind: "genre"; slug: string; value: string }
  | { kind: "year"; slug: string; value: number }
  | { kind: "country"; slug: string; value: string }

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

export function resolveMediaFacet(
  rawSlug: string,
  names: CatalogFacetNames,
): MediaFacet | null {
  const slug = rawSlug.trim().toLocaleLowerCase("ru")

  if (YEAR_FACET_RE.test(slug)) {
    const year = Number(slug)
    if (year < names.yearMin || year > names.yearMax) return null
    return { kind: "year", slug, value: year }
  }

  const genre = names.genres.find((name) => createGenreFacetSlug(name) === slug)
  if (genre) return { kind: "genre", slug, value: genre }

  const country = names.countries.find((name) => createCountryFacetSlug(name) === slug)
  if (country) return { kind: "country", slug, value: country }

  return null
}

export function buildFacetMediaParams(
  collection: MediaCollection,
  facet: MediaFacet,
  query: FacetQueryParams = { year: null, region: null, sort: "default", page: 1 },
): GetMediaParams {
  const base: GetMediaParams = {
    ...QUALITY_FILTERS,
    types: collection.filters.types,
    sort: query.sort,
    page: query.page,
    limit: MEDIA_PAGE_SIZE,
  }

  if (facet.kind === "genre") {
    const region = getRegionBySlug(query.region)
    return {
      ...base,
      requiredGenres: [facet.value],
      ...(region ? { countries: [...region.countries] } : {}),
      ...(query.year ? getYearRange(query.year) : {}),
    }
  }

  if (facet.kind === "year") {
    return { ...base, yearFrom: facet.value, yearTo: facet.value }
  }

  return { ...base, countries: [facet.value] }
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
  facet: MediaFacet,
  names: CatalogFacetNames,
): RelatedFacetLink[] {
  if (facet.kind === "genre") {
    return RELATED_GENRE_NAMES.filter(
      (name) => name !== facet.value && names.genres.includes(name),
    ).map((name) => ({
      label: getGenreTitle(name),
      facet: { kind: "genre", slug: createGenreFacetSlug(name), value: name },
    }))
  }

  if (facet.kind === "country") {
    return RELATED_COUNTRY_NAMES.filter(
      (name) => name !== facet.value && names.countries.includes(name),
    ).map((name) => ({
      label: getCountryLabel(name),
      facet: { kind: "country", slug: createCountryFacetSlug(name), value: name },
    }))
  }

  return [facet.value - 2, facet.value - 1, facet.value + 1, facet.value + 2]
    .filter((year) => year >= names.yearMin && year <= names.yearMax)
    .map((year) => ({
      label: `${year} год`,
      facet: { kind: "year", slug: String(year), value: year },
    }))
}

export function buildFacetSeo(
  collection: MediaCollection,
  facet: MediaFacet,
  totalCount: number,
  page = 1,
  sampleTitle?: string,
): FacetSeo {
  const typeLabel = TYPE_LABEL_PLURAL[collection.type]
  const typeWord = typeLabel.toLocaleLowerCase("ru")
  let heading: string
  let breadcrumbLabel: string

  if (facet.kind === "genre") {
    const genre = facet.value.toLocaleLowerCase("ru")
    breadcrumbLabel = getGenreTitle(facet.value)
    heading =
      collection.type === "movie"
        ? `${getGenreTitle(facet.value)} смотреть онлайн`
        : `${typeLabel} в жанре «${genre}» смотреть онлайн`
  } else if (facet.kind === "year") {
    breadcrumbLabel = `${facet.value} год`
    heading = `${typeLabel} ${facet.value} года смотреть онлайн`
  } else {
    breadcrumbLabel = getCountryLabel(facet.value)
    heading = `${typeLabel} ${getCountryFrom(facet.value)} смотреть онлайн`
  }

  const countLabel = `${totalCount} ${pluralize(totalCount, ["тайтл", "тайтла", "тайтлов"])}`
  const sample = sampleTitle ? ` В подборке — «${sampleTitle}» и другие тайтлы.` : ""
  const description = `${heading} — ${countLabel} с высоким рейтингом IMDb и Кинопоиска.${sample} Только качественные ${typeWord} в хорошем качестве на LORDFILM.`
  const title =
    page > 1 ? `${heading} — страница ${page} — LORDFILM` : `${heading} — LORDFILM`
  const canonicalPath = `/${collection.slug}/${facet.slug}${page > 1 ? `?p=${page}` : ""}`

  return { heading, description, title, canonicalPath, breadcrumbLabel }
}
