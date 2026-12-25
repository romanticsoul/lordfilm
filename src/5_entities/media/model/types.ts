export type MediaType = "movie" | "tv-series" | "cartoon" | "animated-series" | "anime"

export type MediaStatus =
  "completed" | "ongoing" | "announced" | "filming" | "pre-production" | "post-production"

export type MediaProfession = {
  key: string
  label: string
  raw: string
  professionId: number | null
}

export type MediaCreditPerson = {
  id: number
  name: string
  enName?: string
  photo?: string
  roles: MediaProfession[]
}

export type Media = {
  id: number
  slug: string
  title: string
  originalTitle?: string
  shortDescription: string
  description: string
  type: MediaType
  status: MediaStatus
  year: number
  endYear?: number
  ratingKp: number
  ratingImdb?: number
  ratingTmdb?: number
  ratingAverage: number
  votes: number
  votesImdb?: number
  votesTmdb?: number
  ageRating: number
  durationMinutes?: number
  seasons?: number
  episodes?: number
  genres: string[]
  countries: string[]
  director?: string
  cast?: MediaCreditPerson[]
  credits?: MediaCreditPerson[]
  studio?: string
  poster: string
  backdrop: string
  top10?: number
  top250?: number
  isSeries: boolean
}

export type MediaSort = "default" | "rating" | "year"

export type GetMediaParams = {
  types?: MediaType[]
  ids?: number[]
  excludeIds?: number[]
  genres?: string[]
  requiredGenres?: string[]
  excludeGenres?: string[]
  countries?: string[]
  excludeCountries?: string[]
  ratingKpFrom?: number
  ratingKpTo?: number
  ratingImdbFrom?: number
  ratingImdbTo?: number
  ratingAverageFrom?: number
  ratingAverageTo?: number
  votesKpFrom?: number
  votesKpTo?: number
  studios?: string[]
  yearFrom?: number
  yearTo?: number
  query?: string
  sort?: MediaSort
  page?: number
  limit?: number
  isSeries?: boolean
}

export type MediaResponse = {
  items: Media[]
  page: number
  totalPages: number
  totalCount: number
  limit: number
}

export type MediaSuggestion = Pick<
  Media,
  "id" | "slug" | "title" | "year" | "type" | "poster" | "ratingAverage"
>

export type MediaPlayerEmbed = {
  publisherId: string
  contentType: "movie" | "series" | "kp" | "imdb"
  contentId: string
}

export type MediaPlayer =
  | {
      id: number
      provider: string
      name: string
      kind: "iframe"
      url: string
    }
  | {
      id: number
      provider: string
      name: string
      kind: "embed"
      embed: MediaPlayerEmbed
    }

export type MediaPlayerContext = {
  kinopoiskId: number
  title: string
  year: number
  type: MediaType
  isSeries: boolean
}
