import { Link } from "@tanstack/react-router"

import { GENRE_OPTIONS } from "@entities/media"
import { Badge } from "@shared/ui/badge"

type SeoSectionProps = {
  totalCount: number
}

const INFO_BLOCKS = [
  {
    heading: "Как устроен каталог",
    text: "Фильмы, сериалы, мультфильмы, мультсериалы и аниме собраны в тематические коллекции. Ищите по жанру, году выхода, региону или стране производства, изучайте подборки и переходите к похожим тайтлам, актёрам и режиссёрам.",
  },
  {
    heading: "Откуда берутся оценки",
    text: "Средний рейтинг — редакционная оценка на основе Кинопоиска, IMDb и TMDB с учётом числа голосов и байесовским сглаживанием. В базовых подборках остаются тайтлы с оценкой от 6 и заметным числом голосов.",
  },
  {
    heading: "Как выбрать, что посмотреть",
    text: "Начните с коллекции нужного формата или откройте рейтинг и популярные новинки. В карточке тайтла есть описание, рейтинги, состав, длительность и похожие произведения — этого достаточно, чтобы быстро определиться с выбором.",
  },
] as const

export function SeoSection({ totalCount }: SeoSectionProps) {
  const stats = [
    { label: "Тайтлов в каталоге", value: totalCount },
    { label: "Форматов контента", value: 5 },
    { label: "Жанров для выбора", value: GENRE_OPTIONS.length },
  ]

  return (
    <section className="container py-10" aria-labelledby="about-heading">
      <div className="relative overflow-hidden rounded-3xl border bg-card/50 bg-grid p-6 sm:p-10">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-primary/20 blur-3xl"
        />

        <div className="relative grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <Badge variant="secondary" className="mb-4">
              О проекте
            </Badge>
            <h2
              id="about-heading"
              className="font-display text-2xl font-bold tracking-tight text-balance sm:text-3xl"
            >
              Кино без лишних кликов
            </h2>
            <p className="mt-4 max-w-xl text-pretty text-muted-foreground">
              LORDFILM собирает фильмы, сериалы, мультфильмы и аниме в одном каталоге:
              подборки по жанрам, студиям и настроению помогают быстро найти то, что
              хочется посмотреть.
            </p>
            <p className="mt-3 max-w-xl text-pretty text-muted-foreground">
              Каталог работает на реальных данных ПоискКино: рейтинги, описания, актёры и
              подборки обновляются из собственного API-сервиса. Фильмы и сериалы можно
              смотреть онлайн прямо на сайте.
            </p>
          </div>

          <dl className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col gap-2 border-l-2 border-primary/40 pl-4"
              >
                <dt className="text-xs leading-snug text-muted-foreground">
                  {stat.label}
                </dt>
                <dd className="font-display text-3xl font-bold tracking-tight">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mt-8 grid gap-6 border-t border-border/70 pt-8 md:grid-cols-3">
          {INFO_BLOCKS.map((block) => (
            <div key={block.heading} className="flex flex-col gap-2">
              <h3 className="font-display text-base font-bold tracking-tight">
                {block.heading}
              </h3>
              <p className="text-sm leading-relaxed text-pretty text-muted-foreground">
                {block.text}
              </p>
            </div>
          ))}
        </div>

        <div className="relative mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <Link
            to="/about"
            className="font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
          >
            О проекте
          </Link>
          <Link
            to="/editorial-policy"
            className="font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
          >
            Как формируются рейтинги
          </Link>
          <Link
            to="/pravoobladateljam"
            className="font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
          >
            Правообладателям
          </Link>
        </div>
      </div>
    </section>
  )
}
