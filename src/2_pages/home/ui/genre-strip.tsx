import { Link } from "@tanstack/react-router"

import { GENRE_OPTIONS } from "@entities/media"
import { buttonLinkClass } from "@shared/ui/button-link"
import { SectionHeading } from "@shared/ui/section-heading"

const POPULAR_GENRES = [
  "фантастика",
  "драма",
  "комедия",
  "триллер",
  "боевик",
  "фэнтези",
  "приключения",
  "криминал",
  "мелодрама",
  "детектив",
] as const

const POPULAR_GENRE_OPTIONS = POPULAR_GENRES.flatMap((label) => {
  const option = GENRE_OPTIONS.find((item) => item.label === label)
  return option ? [option] : []
})

export function GenreStrip() {
  return (
    <section className="container py-7" aria-labelledby="genres-heading">
      <SectionHeading
        id="genres-heading"
        title="Жанры"
        description="Быстрый переход к любимым фильмам"
      />
      <div className="flex flex-wrap gap-2">
        {POPULAR_GENRE_OPTIONS.map((genre) => (
          <Link
            key={genre.value}
            to="/$collection"
            params={{ collection: "movies" }}
            search={{ g: genre.value }}
            className={buttonLinkClass({ size: "sm", variant: "outline" })}
          >
            {genre.label}
          </Link>
        ))}
      </div>
    </section>
  )
}
