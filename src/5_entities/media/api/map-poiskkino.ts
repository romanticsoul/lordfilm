import type {
  PoiskkinoListResponse,
  PoiskkinoMovieDetail,
  PoiskkinoMovieSummary,
  PoiskkinoQueryParams,
} from "@shared/api/poiskkino"

import { getProfessionLabel, getProfessionPriority } from "@shared/lib/professions"

import type {
  GetMediaParams,
  Media,
  MediaCreditPerson,
  MediaProfession,
  MediaResponse,
  MediaStatus,
  MediaSuggestion,
  MediaType,
} from "../model/types"

import { MEDIA_PAGE_SIZE } from "../model/constants"

const MEDIA_TYPES: readonly MediaType[] = [
  "movie",
  "tv-series",
  "cartoon",
  "animated-series",
  "anime",
]

const MEDIA_STATUSES: readonly MediaStatus[] = [
  "completed",
  "ongoing",
  "announced",
  "filming",
  "pre-production",
  "post-production",
]

const SORT_TO_POISKKINO: Record<NonNullable<GetMediaParams["sort"]>, string> = {
  default: "-popularity",
  rating: "-rating.average",
  year: "-year",
}

const MAX_CAST_SIZE = 12

// Старый сайт не показывал служебные жанры-категории в media.genres.
const EXCLUDED_GENRES = new Set(["мультфильм", "аниме"])

function mapGenreNames(genres: PoiskkinoMovieSummary["genres"]): string[] {
  return (
    genres
      ?.map((genre) => genre.name)
      .filter((name) => !EXCLUDED_GENRES.has(name.toLocaleLowerCase("ru"))) ?? []
  )
}

function mapMediaType(raw: string): MediaType {
  return MEDIA_TYPES.find((type) => type === raw) ?? "movie"
}

function mapMediaStatus(raw: string): MediaStatus {
  return MEDIA_STATUSES.find((status) => status === raw) ?? "announced"
}

function normalizeText(value: string | null | undefined): string | undefined {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

function unique(values: string[]): string[] {
  return [...new Set(values)]
}

function normalizeIdList(values: number[] | undefined): number[] | undefined {
  if (!values?.length) return undefined
  const ids = [
    ...new Set(values.filter((value) => Number.isSafeInteger(value) && value > 0)),
  ]
  return ids.length > 0 ? ids : undefined
}

function normalizeRating(value: number | undefined): number | undefined {
  if (value === undefined) return undefined
  if (!Number.isFinite(value)) return undefined
  return Math.min(10, Math.max(0, value))
}

function normalizeVotes(value: number | undefined): number | undefined {
  if (value === undefined) return undefined
  if (!Number.isFinite(value)) return undefined
  return Math.max(0, Math.trunc(value))
}

function normalizeStringList(values: string[] | undefined): string[] | undefined {
  if (!values?.length) return undefined
  const list = [...new Set(values.map((value) => value.trim()).filter(Boolean))]
  return list.length > 0 ? list : undefined
}

function formatRange(
  from: number | undefined,
  to: number | undefined,
): string | undefined {
  if (from === undefined && to === undefined) return undefined
  if (from !== undefined && from === to) return String(from)
  return `${from ?? ""}-${to ?? ""}`
}

export function normalizeGetMediaParams(params: GetMediaParams): GetMediaParams {
  const result: GetMediaParams = {}

  if (params.types?.length) result.types = [...new Set(params.types)]
  const ids = normalizeIdList(params.ids)
  if (ids) result.ids = ids
  const excludeIds = normalizeIdList(params.excludeIds)
  if (excludeIds) result.excludeIds = excludeIds
  if (params.genres?.length) result.genres = [...new Set(params.genres)]
  if (params.requiredGenres?.length) {
    result.requiredGenres = [...new Set(params.requiredGenres)]
  }
  if (params.excludeGenres?.length) {
    result.excludeGenres = [...new Set(params.excludeGenres)]
  }
  if (params.countries?.length) result.countries = [...new Set(params.countries)]
  if (params.excludeCountries?.length) {
    result.excludeCountries = [...new Set(params.excludeCountries)]
  }
  const ratingKpFrom = normalizeRating(params.ratingKpFrom)
  if (ratingKpFrom !== undefined) result.ratingKpFrom = ratingKpFrom
  const ratingKpTo = normalizeRating(params.ratingKpTo)
  if (ratingKpTo !== undefined) result.ratingKpTo = ratingKpTo
  const ratingImdbFrom = normalizeRating(params.ratingImdbFrom)
  if (ratingImdbFrom !== undefined) result.ratingImdbFrom = ratingImdbFrom
  const ratingImdbTo = normalizeRating(params.ratingImdbTo)
  if (ratingImdbTo !== undefined) result.ratingImdbTo = ratingImdbTo
  const ratingAverageFrom = normalizeRating(params.ratingAverageFrom)
  if (ratingAverageFrom !== undefined) result.ratingAverageFrom = ratingAverageFrom
  const ratingAverageTo = normalizeRating(params.ratingAverageTo)
  if (ratingAverageTo !== undefined) result.ratingAverageTo = ratingAverageTo
  const votesKpFrom = normalizeVotes(params.votesKpFrom)
  if (votesKpFrom !== undefined) result.votesKpFrom = votesKpFrom
  const votesKpTo = normalizeVotes(params.votesKpTo)
  if (votesKpTo !== undefined) result.votesKpTo = votesKpTo
  const studios = normalizeStringList(params.studios)
  if (studios) result.studios = studios
  if (params.yearFrom !== undefined) result.yearFrom = Math.trunc(params.yearFrom)
  if (params.yearTo !== undefined) result.yearTo = Math.trunc(params.yearTo)
  if (params.query?.trim()) result.query = params.query.trim()
  if (params.sort) result.sort = params.sort
  if (params.page !== undefined) result.page = Math.max(1, Math.trunc(params.page))
  if (params.limit !== undefined) {
    result.limit = Math.min(250, Math.max(1, Math.trunc(params.limit)))
  }
  if (params.isSeries !== undefined) result.isSeries = params.isSeries

  return result
}

export function buildMovieListQuery(params: GetMediaParams): PoiskkinoQueryParams {
  const normalized = normalizeGetMediaParams(params)
  const query: PoiskkinoQueryParams = {
    sort: SORT_TO_POISKKINO[normalized.sort ?? "default"],
    page: normalized.page ?? 1,
    limit: normalized.limit ?? MEDIA_PAGE_SIZE,
    include: "genres",
  }

  if (normalized.types?.length) query.type = normalized.types

  // Универсальный синтаксис ПоискКино: "!" — исключить, "+" — обязательный жанр.
  const ids: string[] = [
    ...(normalized.ids ?? []).map(String),
    ...(normalized.excludeIds ?? []).map((id) => `!${id}`),
  ]
  if (ids.length > 0) query.id = ids

  const genreFilters: string[] = [
    ...(normalized.requiredGenres ?? []).map((genre) => `+${genre}`),
    ...(normalized.genres ?? []),
    ...(normalized.excludeGenres ?? []).map((genre) => `!${genre}`),
  ]
  if (genreFilters.length > 0) query["genres.name"] = genreFilters

  const countryFilters: string[] = [
    ...(normalized.countries ?? []),
    ...(normalized.excludeCountries ?? []).map((country) => `!${country}`),
  ]
  if (countryFilters.length > 0) query["countries.name"] = countryFilters

  if (normalized.studios?.length) query["studios.name"] = normalized.studios
  if (normalized.isSeries !== undefined) query.isSeries = normalized.isSeries

  const ratingKp = formatRange(normalized.ratingKpFrom, normalized.ratingKpTo)
  if (ratingKp !== undefined) query["rating.kp"] = ratingKp

  const ratingImdb = formatRange(normalized.ratingImdbFrom, normalized.ratingImdbTo)
  if (ratingImdb !== undefined) query["rating.imdb"] = ratingImdb

  const ratingAverage = formatRange(
    normalized.ratingAverageFrom,
    normalized.ratingAverageTo,
  )
  if (ratingAverage !== undefined) query["rating.average"] = ratingAverage

  const votesKp = formatRange(normalized.votesKpFrom, normalized.votesKpTo)
  if (votesKp !== undefined) query["votes.kp"] = votesKp

  if (normalized.yearFrom !== undefined || normalized.yearTo !== undefined) {
    const { yearFrom, yearTo } = normalized
    query.year =
      yearFrom !== undefined && yearFrom === yearTo
        ? String(yearFrom)
        : `${yearFrom ?? ""}-${yearTo ?? ""}`
  }

  if (normalized.query) query.q = normalized.query

  return query
}

function applyCommonFields(media: Media, doc: PoiskkinoMovieSummary): void {
  const originalTitle = normalizeText(doc.alternativeName) ?? normalizeText(doc.enName)
  if (originalTitle) media.originalTitle = originalTitle
  if (doc.rating.imdb !== null) media.ratingImdb = doc.rating.imdb
  if (doc.rating.tmdb !== null) media.ratingTmdb = doc.rating.tmdb
  if (doc.votes.imdb > 0) media.votesImdb = doc.votes.imdb
  if (doc.votes.tmdb > 0) media.votesTmdb = doc.votes.tmdb
  if (doc.endYear !== null) media.endYear = doc.endYear
  if (doc.movieLength !== null) media.durationMinutes = doc.movieLength
  if (doc.seasonsCount !== null) media.seasons = doc.seasonsCount
  if (doc.episodesCount !== null) media.episodes = doc.episodesCount
  if (doc.top10 !== null) media.top10 = doc.top10
  if (doc.top250 !== null) media.top250 = doc.top250

  const studio =
    normalizeText(doc.primaryStudio) ??
    doc.studios?.map(normalizeText).find((name): name is string => Boolean(name))
  if (studio) media.studio = studio
  if (doc.genres) media.genres = mapGenreNames(doc.genres)
  if (doc.countries) media.countries = doc.countries.map((country) => country.name)
}

export function mapMediaSummary(doc: PoiskkinoMovieSummary): Media {
  const media: Media = {
    id: doc.id,
    slug: doc.slug,
    title: doc.name,
    shortDescription: normalizeText(doc.shortDescription) ?? "",
    description: "",
    type: mapMediaType(doc.type),
    status: mapMediaStatus(doc.status),
    year: doc.year,
    ratingKp: doc.rating.kp,
    ratingAverage: doc.rating.average,
    votes: doc.votes.kp,
    ageRating: doc.ageRating ?? 0,
    genres: mapGenreNames(doc.genres),
    countries: doc.countries?.map((country) => country.name) ?? [],
    poster: doc.poster.url,
    backdrop: doc.backdrop.url,
    isSeries: doc.isSeries,
  }
  applyCommonFields(media, doc)
  return media
}

function mapProfession(
  profession: string,
  enProfession: string,
  professionId: number | null,
): MediaProfession {
  const key = enProfession || profession
  return {
    key,
    label: getProfessionLabel(key, profession),
    raw: profession,
    professionId,
  }
}

function mapCredits(persons: PoiskkinoMovieDetail["persons"]): MediaCreditPerson[] {
  const byId = new Map<number, MediaCreditPerson>()

  for (const person of persons) {
    const name = normalizeText(person.name)
    if (!name) continue

    let credit = byId.get(person.id)
    if (!credit) {
      credit = {
        id: person.id,
        name,
        roles: [],
      }
      const enName = normalizeText(person.enName)
      const photo = normalizeText(person.photo)
      if (enName) credit.enName = enName
      if (photo) credit.photo = photo
      byId.set(person.id, credit)
    }

    const role = mapProfession(
      person.profession,
      person.enProfession,
      person.professionId,
    )
    if (!credit.roles.some((item) => item.key === role.key)) {
      credit.roles.push(role)
    }
  }

  const credits = [...byId.values()]
  for (const credit of credits) {
    credit.roles.sort(
      (a, b) => getProfessionPriority(a.key) - getProfessionPriority(b.key),
    )
  }
  return credits
}

export function mapMediaDetail(doc: PoiskkinoMovieDetail): Media {
  const media = mapMediaSummary(doc)
  media.shortDescription = normalizeText(doc.shortDescription) ?? ""
  media.description = doc.description
  media.genres = mapGenreNames(doc.genres)
  media.countries = doc.countries.map((country) => country.name)

  const credits = mapCredits(doc.persons)
  if (credits.length > 0) media.credits = credits

  const directors = unique(
    credits
      .filter((person) => person.roles.some((role) => role.key === "director"))
      .map((person) => person.name),
  )
  if (directors.length > 0) media.director = directors.join(", ")

  const cast = credits
    .filter((person) => person.roles.some((role) => role.key === "actor"))
    .slice(0, MAX_CAST_SIZE)
  if (cast.length > 0) media.cast = cast

  const seasonsCount = doc.seasonsCount ?? doc.seasons.length
  if (seasonsCount > 0) media.seasons = seasonsCount

  const episodesCount =
    doc.episodesCount ??
    doc.seasons.reduce(
      (sum, season) => sum + (season.episodesCount ?? season.episodes.length),
      0,
    )
  if (episodesCount > 0) media.episodes = episodesCount

  const studio =
    normalizeText(doc.primaryStudio) ??
    doc.studios.map(normalizeText).find((name): name is string => Boolean(name))
  if (studio) media.studio = studio

  return media
}

export function mapMediaListResponse(
  response: PoiskkinoListResponse<PoiskkinoMovieSummary>,
): MediaResponse {
  const totalCount = response.pagination.total ?? 0
  const limit = response.pagination.limit
  const totalPages =
    response.pagination.pages ?? (totalCount > 0 ? Math.ceil(totalCount / limit) : 0)

  return {
    items: response.docs.map(mapMediaSummary),
    page: response.pagination.page ?? 1,
    totalPages,
    totalCount,
    limit,
  }
}

export function mapMediaSuggestion(doc: PoiskkinoMovieSummary): MediaSuggestion {
  return {
    id: doc.id,
    slug: doc.slug,
    title: doc.name,
    year: doc.year,
    type: mapMediaType(doc.type),
    poster: doc.poster.url,
    ratingAverage: doc.rating.average,
  }
}
