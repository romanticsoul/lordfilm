import type { MediaType } from "./types"

export type MediaCollection = {
  slug: string
  type: MediaType
  parentSlug: string | null
  chipTitle: string
  title: string
  description: string
  filters: {
    types: MediaType[]
    genres?: string[]
    excludeGenres?: string[]
    countries?: string[]
    excludeCountries?: string[]
    studio?: string
    isSeries?: boolean
  }
}

export const COLLECTIONS: MediaCollection[] = [
  // ── Основные ────────────────────────────────────────────────────────────────
  {
    slug: "movies",
    type: "movie",
    parentSlug: null,
    chipTitle: "Все фильмы",
    title: "Фильмы смотреть онлайн",
    description:
      "Полнометражное кино на любой вкус: фантастика, драмы, комедии, триллеры и новые релизы. Выбирайте настроение — остальное сделает подборка.",
    filters: { types: ["movie"] },
  },
  {
    slug: "series",
    type: "tv-series",
    parentSlug: null,
    chipTitle: "Все сериалы",
    title: "Сериалы смотреть онлайн",
    description:
      "Захватывающие сезоны, любимые герои и шоу, о которых говорят. Смотрите российские и зарубежные сериалы в одном месте.",
    filters: { types: ["tv-series"] },
  },
  {
    slug: "cartoon",
    type: "cartoon",
    parentSlug: null,
    chipTitle: "Все мультфильмы",
    title: "Мультфильмы смотреть онлайн",
    description:
      "Яркие истории для детей и взрослых: от классической анимации до современных хитов. Уютный вечер начинается здесь.",
    filters: { types: ["cartoon"] },
  },
  {
    slug: "animated-series",
    type: "animated-series",
    parentSlug: null,
    chipTitle: "Все мультсериалы",
    title: "Мультсериалы смотреть онлайн",
    description:
      "Анимационные сериалы, которые хочется пересматривать: комедии, фантастика и приключения для всей семьи.",
    filters: { types: ["animated-series"] },
  },
  {
    slug: "anime",
    type: "anime",
    parentSlug: null,
    chipTitle: "Всё аниме",
    title: "Аниме смотреть онлайн",
    description:
      "Легендарные тайтлы и свежие сезоны: сёнэны, триллеры, романтика и полнометражные шедевры из Японии.",
    filters: { types: ["anime"] },
  },

  // ── Подборки фильмов ────────────────────────────────────────────────────────
  {
    slug: "russian-movies",
    type: "movie",
    parentSlug: "movies",
    chipTitle: "Российские",
    title: "Российские фильмы смотреть онлайн",
    description:
      "Отечественное кино разных лет: культовая классика, спортивные драмы и современные хиты.",
    filters: { types: ["movie"], countries: ["Россия", "СССР"] },
  },
  {
    slug: "foreign-movies",
    type: "movie",
    parentSlug: "movies",
    chipTitle: "Зарубежные",
    title: "Зарубежные фильмы смотреть онлайн",
    description:
      "Блокбастеры и авторское кино из США, Европы и Азии — в высоком качестве и с удобным выбором.",
    filters: { types: ["movie"], excludeCountries: ["Россия", "СССР"] },
  },
  {
    slug: "war-movies",
    type: "movie",
    parentSlug: "movies",
    chipTitle: "Про войну",
    title: "Фильмы про войну смотреть онлайн",
    description: "Исторические и военные драмы о мужестве, потерях и цене победы.",
    filters: { types: ["movie"], genres: ["военный"] },
  },

  // ── Подборки сериалов ───────────────────────────────────────────────────────
  {
    slug: "russian-series",
    type: "tv-series",
    parentSlug: "series",
    chipTitle: "Российские",
    title: "Российские сериалы смотреть онлайн",
    description:
      "Громкие премьеры и любимые проекты российского производства: криминальные драмы, комедии и не только.",
    filters: { types: ["tv-series"], countries: ["Россия"] },
  },
  {
    slug: "foreign-series",
    type: "tv-series",
    parentSlug: "series",
    chipTitle: "Зарубежные",
    title: "Зарубежные сериалы смотреть онлайн",
    description:
      "Шоу из США, Великобритании, Турции и других стран: драмы, фантастика и комедии с мировым успехом.",
    filters: { types: ["tv-series"], excludeCountries: ["Россия"] },
  },
  {
    slug: "turkish-series",
    type: "tv-series",
    parentSlug: "series",
    chipTitle: "Турция",
    title: "Турецкие сериалы смотреть онлайн",
    description:
      "Романтические истории, исторические саги и драмы, покорившие зрителей по всему миру.",
    filters: { types: ["tv-series"], countries: ["Турция"] },
  },
  {
    slug: "netflix-series",
    type: "tv-series",
    parentSlug: "series",
    chipTitle: "Netflix",
    title: "Сериалы от Netflix смотреть онлайн",
    description:
      "Оригинальные проекты Netflix: от фэнтези-эпопей до камерных драм и документальных хитов.",
    filters: { types: ["tv-series"], studio: "Netflix" },
  },
  {
    slug: "hbo-series",
    type: "tv-series",
    parentSlug: "series",
    chipTitle: "HBO",
    title: "Сериалы от HBO смотреть онлайн",
    description:
      "Культовые шоу HBO, изменившие представление о сериалах: большие истории, смелые темы и безупречная драматургия.",
    filters: { types: ["tv-series"], studio: "HBO" },
  },
  {
    slug: "prime-series",
    type: "tv-series",
    parentSlug: "series",
    chipTitle: "Prime Video",
    title: "Сериалы от Amazon Prime смотреть онлайн",
    description:
      "Эксклюзивные проекты Amazon Prime Video: супергеройские драмы, фантастика и приключения.",
    filters: { types: ["tv-series"], studio: "Amazon Prime Video" },
  },
  {
    slug: "apple-series",
    type: "tv-series",
    parentSlug: "series",
    chipTitle: "Apple TV+",
    title: "Сериалы от Apple TV+ смотреть онлайн",
    description:
      "Оригинальные сериалы Apple TV+: фантастика, драмы и комедии с акцентом на качество и атмосферу.",
    filters: { types: ["tv-series"], studio: "Apple TV" },
  },
  {
    slug: "disney-series",
    type: "tv-series",
    parentSlug: "series",
    chipTitle: "Disney+",
    title: "Сериалы от Disney+ смотреть онлайн",
    description:
      "Истории для всей семьи, приключения далёких галактик и проекты больших вселенных.",
    filters: { types: ["tv-series"], studio: "Disney+" },
  },
  {
    slug: "hulu-series",
    type: "tv-series",
    parentSlug: "series",
    chipTitle: "Hulu",
    title: "Сериалы от Hulu смотреть онлайн",
    description:
      "Смелые драмы, комедии и триллеры из библиотеки Hulu — для тех, кто любит неожиданные сюжеты.",
    filters: { types: ["tv-series"], studio: "Hulu" },
  },

  // ── Подборки аниме ──────────────────────────────────────────────────────────
  {
    slug: "anime-movies",
    type: "anime",
    parentSlug: "anime",
    chipTitle: "Фильмы",
    title: "Аниме-фильмы смотреть онлайн",
    description:
      "Полнометражное аниме: трогательные истории, волшебные миры и работы великих режиссёров.",
    filters: { types: ["anime"], isSeries: false },
  },
  {
    slug: "anime-series",
    type: "anime",
    parentSlug: "anime",
    chipTitle: "Сериалы",
    title: "Аниме-сериалы смотреть онлайн",
    description:
      "Многосерийные аниме на любой вкус: от захватывающих боёв до психологических триллеров.",
    filters: { types: ["anime"], isSeries: true },
  },
  {
    slug: "japan-anime",
    type: "anime",
    parentSlug: "anime",
    chipTitle: "Япония",
    title: "Японское аниме смотреть онлайн",
    description:
      "Классика и новинки из Страны восходящего солнца — оригинальные истории с уникальным стилем.",
    filters: { types: ["anime"], countries: ["Япония"] },
  },
]

export function getCollectionBySlug(slug: string) {
  return COLLECTIONS.find((collection) => collection.slug === slug)
}

export function getCollectionsByType(type: MediaCollection["type"]) {
  return COLLECTIONS.filter((collection) => collection.type === type)
}
