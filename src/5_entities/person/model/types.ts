export type PersonMediaType =
  "movie" | "tv-series" | "cartoon" | "animated-series" | "anime"

export type PersonProfession = {
  professionId: number | null
  label: string
  raw: string
}

export type Person = {
  id: number
  slug: string
  name: string
  enName?: string
  photo?: string
  professions: PersonProfession[]
  moviesCount: number
  birthday?: string
  death?: string
  age?: number
  growth?: number
  sex?: string
  birthPlace?: string
  deathPlace?: string
  countAwards?: number
  facts: string[]
}

export type PersonFilmographyRole = {
  key: string
  label: string
  raw: string
  professionId: number | null
}

export type PersonFilmographyItem = {
  id: number
  slug: string
  title: string
  originalTitle?: string
  year: number
  endYear?: number
  type: PersonMediaType
  ratingAverage: number
  votes: number
  ageRating?: number
  poster: string
  genres: string[]
  roles: PersonFilmographyRole[]
}

export type PersonFilmographyResponse = {
  items: PersonFilmographyItem[]
  page: number
  totalPages: number
  totalCount: number
  limit: number
}
