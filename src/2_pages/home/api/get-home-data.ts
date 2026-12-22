import {
  getCollectionBySlug,
  getFeaturedMedia,
  getMedia,
  getTopRatedMedia,
  type Media,
} from "@entities/media"

export type HomeRow = {
  slug: string
  title: string
  items: Media[]
}

export type HomePageData = {
  featured: Media[]
  topTen: Media[]
  rows: HomeRow[]
  totalCount: number
}

const HOME_ROWS = [
  { slug: "movies", title: "Фильмы" },
  { slug: "series", title: "Сериалы" },
  { slug: "cartoon", title: "Мультфильмы" },
  { slug: "animated-series", title: "Мультсериалы" },
  { slug: "anime", title: "Аниме" },
] as const

async function getHomeRow(slug: string, title: string): Promise<HomeRow> {
  const collection = getCollectionBySlug(slug)
  if (!collection) return { slug, title, items: [] }

  const currentYear = new Date().getFullYear()
  const response = await getMedia({
    ...collection.filters,
    ratingImdbFrom: 7,
    ratingImdbTo: 10,
    votesKpFrom: 1000,
    yearFrom: currentYear - 2,
    yearTo: currentYear,
    sort: "default",
    limit: 10,
  })

  return { slug, title, items: response.items }
}

export async function getHomePageData(): Promise<HomePageData> {
  const [featured, topTen, rows, stats] = await Promise.all([
    getFeaturedMedia(),
    getTopRatedMedia(),
    Promise.all(HOME_ROWS.map((row) => getHomeRow(row.slug, row.title))),
    getMedia({ limit: 1 }),
  ])

  return {
    featured,
    topTen,
    rows,
    totalCount: stats.totalCount,
  }
}
