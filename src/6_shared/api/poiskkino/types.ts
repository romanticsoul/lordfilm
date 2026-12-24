export type PoiskkinoQueryValue =
  string | number | boolean | readonly string[] | null | undefined

export type PoiskkinoQueryParams = Record<string, PoiskkinoQueryValue>

export type PoiskkinoImage = {
  url: string
  previewUrl: string | null
}

export type PoiskkinoGenre = {
  id: number
  name: string
  slug: string | null
}

export type PoiskkinoCountry = {
  id: number
  name: string
}

export type PoiskkinoRating = {
  kp: number
  imdb: number | null
  tmdb: number | null
  average: number
}

export type PoiskkinoVotes = {
  kp: number
  imdb: number
  tmdb: number
}

export type PoiskkinoMovieSummary = {
  id: number
  slug: string
  externalId: {
    imdb: string | null
    tmdb: number | null
    kpHD: string | null
  }
  name: string
  alternativeName: string | null
  enName: string | null
  shortDescription?: string | null
  type: string
  status: string
  isSeries: boolean
  year: number
  endYear: number | null
  rating: PoiskkinoRating
  votes: PoiskkinoVotes
  ageRating: number | null
  movieLength: number | null
  seriesLength: number | null
  totalSeriesLength: number | null
  seasonsCount: number | null
  episodesCount: number | null
  poster: PoiskkinoImage
  backdrop: PoiskkinoImage
  logo: { url: string } | null
  top10: number | null
  top250: number | null
  primaryStudio: string | null
  updatedAt: string
  createdAt: string | null
  genres?: PoiskkinoGenre[]
  countries?: PoiskkinoCountry[]
  studios?: string[]
}

export type PoiskkinoEpisode = {
  number: number
  name: string | null
  enName: string | null
  airDate: string | null
  date: string | null
  description: string | null
  enDescription: string | null
  still: PoiskkinoImage | null
}

export type PoiskkinoSeason = {
  number: number
  name: string | null
  enName: string | null
  airDate: string | null
  description: string | null
  enDescription: string | null
  duration: number | null
  episodesCount: number | null
  poster: PoiskkinoImage | null
  episodes: PoiskkinoEpisode[]
}

export type PoiskkinoPersonInMovie = {
  id: number
  name: string
  enName: string | null
  photo: string | null
  profession: string
  enProfession: string
  professionId: number | null
}

export type PoiskkinoPersonDetail = {
  id: number
  name: string
  enName: string | null
  photo: string | null
  sex: string | null
  birthday: string | null
  death: string | null
  age: number | null
  growth: number | null
  birthPlace: string | null
  deathPlace: string | null
  countAwards: number | null
  profession: Array<{ value: string; professionId: number | null }>
  facts: Array<{ value: string }>
  moviesCount: number
}

export type PoiskkinoPersonMovie = PoiskkinoMovieSummary & {
  roles: Array<{
    profession: string
    enProfession: string
    professionId: number | null
  }>
}

export type PoiskkinoMovieDetail = Omit<
  PoiskkinoMovieSummary,
  "genres" | "countries" | "studios"
> & {
  description: string
  shortDescription: string
  slogan: string | null
  genres: PoiskkinoGenre[]
  countries: PoiskkinoCountry[]
  studios: string[]
  persons: PoiskkinoPersonInMovie[]
  seasonsInfo: Array<{ number: number; episodesCount: number | null }>
  seasons: PoiskkinoSeason[]
  collections: Array<{ slug: string; name: string }>
  updatedAt: string
}

export type PoiskkinoListResponse<T> = {
  docs: T[]
  pagination: {
    limit: number
    total: number | null
    hasNext: boolean
    nextCursor?: string | null
    page?: number
    pages?: number | null
    hasPrev?: boolean
  }
  links: {
    self: string
    next?: string
    prev?: string
    first?: string
    last?: string
  }
}

export type PoiskkinoProblem = {
  type: string
  code: string
  title: string
  status: number
  detail: string
  errors?: Array<{ parameter?: string; message: string }>
}
