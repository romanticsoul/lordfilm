import { GENRE_OPTIONS } from "@entities/media"
import { Badge } from "@shared/ui/badge"

type SeoSectionProps = {
  totalCount: number
}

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
              подборки обновляются из собственного API-сервиса. Следующий шаг —
              подключение источников видео для плеера.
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
      </div>
    </section>
  )
}
