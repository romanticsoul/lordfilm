import { MediaCarousel } from "@entities/media"

import type { HomePageData } from "../api/get-home-data"

import { GenreStrip } from "./genre-strip"
import { HeroCarousel } from "./hero-carousel"
import { SeoSection } from "./seo-section"
import { StudioStrip } from "./studio-strip"

type HomePageProps = {
  data: HomePageData
}

export function HomePage({ data }: HomePageProps) {
  return (
    <>
      <h1 className="sr-only">
        LORDFILM — фильмы и сериалы смотреть онлайн в хорошем качестве
      </h1>
      <HeroCarousel items={data.featured} />
      <MediaCarousel
        title="Топ-10 по рейтингу"
        description="Самые высокие оценки Кинопоиска среди популярных фильмов и сериалов"
        items={data.topTen}
        ranked
      />
      {data.rows.map((row) => (
        <MediaCarousel
          key={row.slug}
          title={row.title}
          items={row.items}
          moreCollection={row.slug}
        />
      ))}
      <GenreStrip />
      <StudioStrip />
      <SeoSection totalCount={data.totalCount} />
    </>
  )
}
