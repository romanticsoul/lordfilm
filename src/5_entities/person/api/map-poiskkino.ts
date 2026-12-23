import type {
  PoiskkinoListResponse,
  PoiskkinoPersonDetail,
  PoiskkinoPersonMovie,
} from "@shared/api/poiskkino"

import {
  getProfessionKeyById,
  getProfessionLabel,
  getProfessionPriority,
} from "@shared/lib/professions"
import { createPersonSlug } from "@shared/lib/slug"

import type {
  Person,
  PersonFilmographyItem,
  PersonFilmographyResponse,
  PersonFilmographyRole,
  PersonMediaType,
  PersonProfession,
} from "../model/types"

const MEDIA_TYPES: readonly PersonMediaType[] = [
  "movie",
  "tv-series",
  "cartoon",
  "animated-series",
  "anime",
]

function normalizeText(value: string | null | undefined): string | undefined {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

function mapMediaType(raw: string): PersonMediaType {
  return MEDIA_TYPES.find((type) => type === raw) ?? "movie"
}

function mapProfession(profession: {
  value: string
  professionId: number | null
}): PersonProfession {
  const key = getProfessionKeyById(profession.professionId) ?? profession.value
  const label = getProfessionLabel(key, profession.value) || profession.value
  return {
    professionId: profession.professionId,
    raw: profession.value,
    label,
  }
}

export function mapPersonDetail(doc: PoiskkinoPersonDetail): Person {
  const person: Person = {
    id: doc.id,
    slug: createPersonSlug(doc.id, doc.name),
    name: doc.name,
    professions: doc.profession.map(mapProfession),
    moviesCount: doc.moviesCount,
    facts: doc.facts
      .map((fact) => normalizeText(fact.value))
      .filter((value): value is string => Boolean(value)),
  }

  const enName = normalizeText(doc.enName)
  if (enName) person.enName = enName
  const photo = normalizeText(doc.photo)
  if (photo) person.photo = photo
  const sex = normalizeText(doc.sex)
  if (sex) person.sex = sex
  const birthday = normalizeText(doc.birthday)
  if (birthday) person.birthday = birthday
  const death = normalizeText(doc.death)
  if (death) person.death = death
  const birthPlace = normalizeText(doc.birthPlace)
  if (birthPlace) person.birthPlace = birthPlace
  const deathPlace = normalizeText(doc.deathPlace)
  if (deathPlace) person.deathPlace = deathPlace
  if (typeof doc.age === "number") person.age = doc.age
  if (typeof doc.growth === "number") person.growth = doc.growth
  if (typeof doc.countAwards === "number") person.countAwards = doc.countAwards

  return person
}

function mapFilmographyRole(role: {
  profession: string
  enProfession: string
  professionId: number | null
}): PersonFilmographyRole {
  const key = role.enProfession || role.profession
  return {
    key,
    raw: role.profession,
    professionId: role.professionId,
    label: getProfessionLabel(key, role.profession) || role.profession,
  }
}

export function mapPersonMovie(doc: PoiskkinoPersonMovie): PersonFilmographyItem {
  const originalTitle = normalizeText(doc.alternativeName) ?? normalizeText(doc.enName)

  const item: PersonFilmographyItem = {
    id: doc.id,
    slug: doc.slug,
    title: doc.name,
    year: doc.year,
    type: mapMediaType(doc.type),
    ratingAverage: doc.rating.average,
    votes: doc.votes.kp,
    poster: doc.poster.url,
    genres: doc.genres?.map((genre) => genre.name) ?? [],
    roles: doc.roles
      .map(mapFilmographyRole)
      .toSorted((a, b) => getProfessionPriority(a.key) - getProfessionPriority(b.key)),
  }
  if (originalTitle) item.originalTitle = originalTitle
  if (doc.endYear !== null) item.endYear = doc.endYear
  if (typeof doc.ageRating === "number" && doc.ageRating > 0) {
    item.ageRating = doc.ageRating
  }
  return item
}

export function mapPersonFilmographyResponse(
  response: PoiskkinoListResponse<PoiskkinoPersonMovie>,
): PersonFilmographyResponse {
  const totalCount = response.pagination.total ?? 0
  const limit = response.pagination.limit
  const totalPages =
    response.pagination.pages ?? (totalCount > 0 ? Math.ceil(totalCount / limit) : 0)

  return {
    items: response.docs.map(mapPersonMovie),
    page: response.pagination.page ?? 1,
    totalPages,
    totalCount,
    limit,
  }
}
