import type { MediaSort, MediaStatus, MediaType } from "./types"

export const TYPE_LABEL: Record<MediaType, string> = {
  movie: "Фильм",
  "tv-series": "Сериал",
  cartoon: "Мультфильм",
  "animated-series": "Мультсериал",
  anime: "Аниме",
}

export const TYPE_LABEL_PLURAL: Record<MediaType, string> = {
  movie: "Фильмы",
  "tv-series": "Сериалы",
  cartoon: "Мультфильмы",
  "animated-series": "Мультсериалы",
  anime: "Аниме",
}

export const TYPE_COLLECTION: Record<MediaType, string> = {
  movie: "movies",
  "tv-series": "series",
  cartoon: "cartoon",
  "animated-series": "animated-series",
  anime: "anime",
}

export const MEDIA_PAGE_SIZE = 20

export const STATUS_LABEL: Record<MediaStatus, string> = {
  completed: "Завершён",
  ongoing: "Выходит",
  announced: "Анонсирован",
  filming: "Снимается",
  "pre-production": "В подготовке",
  "post-production": "Постпродакшн",
}

export const QUALITY_FILTERS = {
  ratingAverageFrom: 7,
  ratingAverageTo: 10,
  votesKpFrom: 1000,
} as const

export const ADULT_EXCLUDED_GENRES = ["для взрослых"] as const

export const NON_FICTION_EXCLUDED_GENRES = [
  "документальный",
  "мюзикл",
  "музыка",
  "концерт",
  "реальное ТВ",
] as const

export const SORT_OPTIONS = [
  { value: "default", label: "По популярности" },
  { value: "rating", label: "По рейтингу" },
  { value: "year", label: "По дате выхода" },
] as const satisfies ReadonlyArray<{ value: MediaSort; label: string }>

export const YEAR_OPTIONS = [
  { value: "all", label: "За всё время" },
  { value: "2024-2026", label: "2024 – 2026" },
  { value: "2020-2023", label: "2020 – 2023" },
  { value: "2010-2019", label: "2010 – 2019" },
  { value: "2000-2009", label: "2000 – 2009" },
  { value: "1990-1999", label: "1990 – 1999" },
  { value: "before-1990", label: "до 1990" },
] as const

export const STUDIOS = [
  { name: "Netflix", slug: "netflix-series", hint: "Оригинальные сериалы" },
  { name: "HBO", slug: "hbo-series", hint: "Культовые шоу" },
  { name: "Prime Video", slug: "prime-series", hint: "Эксклюзивы Amazon" },
  { name: "Apple TV+", slug: "apple-series", hint: "Проекты Apple" },
  { name: "Disney+", slug: "disney-series", hint: "Истории для всей семьи" },
  { name: "Hulu", slug: "hulu-series", hint: "Смелые истории" },
] as const
