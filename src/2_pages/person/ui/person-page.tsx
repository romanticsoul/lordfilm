import { IconMovieOff } from "@tabler/icons-react"
import { Link } from "@tanstack/react-router"

import { TYPE_LABEL } from "@entities/media"
import {
  buildPersonSummary,
  type Person,
  PersonAvatar,
  PersonFilmographyCard,
  type PersonFilmographyResponse,
} from "@entities/person"
import { MediaPagination } from "@features/media-pagination"
import { PAGE_TOP_OFFSET } from "@shared/config/layout"
import { pluralize } from "@shared/lib/pluralize"
import { cn } from "@shared/lib/utils"
import { Badge } from "@shared/ui/badge"
import { buttonLinkClass } from "@shared/ui/button-link"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@shared/ui/empty"
import { PageBreadcrumb, type PageBreadcrumbItem } from "@shared/ui/page-breadcrumb"

type PersonPageProps = {
  person: Person
  filmography: PersonFilmographyResponse
}

type PersonDetail = {
  label: string
  value: string
}

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date)
}

function getPersonDetails(person: Person): PersonDetail[] {
  const details: PersonDetail[] = []
  if (person.birthday) {
    details.push({ label: "Дата рождения", value: formatDate(person.birthday) })
  }
  if (person.age !== undefined) {
    details.push({
      label: "Возраст",
      value: `${person.age} ${pluralize(person.age, ["год", "года", "лет"])}`,
    })
  }
  if (person.growth !== undefined) {
    details.push({ label: "Рост", value: `${person.growth} см` })
  }
  if (person.birthPlace) {
    details.push({ label: "Место рождения", value: person.birthPlace })
  }
  if (person.death) {
    details.push({ label: "Дата смерти", value: formatDate(person.death) })
  }
  if (person.deathPlace) {
    details.push({ label: "Место смерти", value: person.deathPlace })
  }
  if (person.countAwards !== undefined && person.countAwards > 0) {
    details.push({ label: "Награды", value: String(person.countAwards) })
  }
  return details
}

export function PersonPage({ person, filmography }: PersonPageProps) {
  const details = getPersonDetails(person)
  const worksLabel = pluralize(filmography.totalCount, ["работа", "работы", "работ"])
  const breadcrumbs: PageBreadcrumbItem[] = [
    { label: "Главная", link: <Link to="/" /> },
    { label: person.name },
  ]

  return (
    <div className="pb-10">
      <section className="relative overflow-hidden border-b bg-card/30">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-grid opacity-60"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-10 size-96 rounded-full bg-primary/15 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-40 -left-20 size-80 rounded-full bg-primary/10 blur-3xl"
        />

        <div
          className={cn("relative container flex flex-col gap-6 pb-10", PAGE_TOP_OFFSET)}
        >
          <PageBreadcrumb items={breadcrumbs} />

          <div className="grid gap-6 md:grid-cols-[230px_minmax(0,1fr)] md:gap-10">
            <div className="relative mx-auto w-fit md:mx-0">
              <div
                aria-hidden
                className="absolute -inset-3 rounded-full bg-primary/20 blur-2xl"
              />
              <PersonAvatar
                name={person.name}
                photo={person.photo}
                className="relative size-44 rounded-3xl shadow-2xl ring-4 ring-primary/25 md:size-56"
                fallbackClassName="text-4xl md:text-5xl"
                sizes="(min-width: 768px) 224px, 176px"
              />
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                {person.professions.length > 0 ? (
                  person.professions.map((profession) => (
                    <Badge
                      key={`${profession.professionId ?? "role"}-${profession.label}`}
                      variant="secondary"
                    >
                      {profession.label}
                    </Badge>
                  ))
                ) : (
                  <Badge variant="secondary">Персона</Badge>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <h1 className="font-display text-3xl leading-[1.05] font-black tracking-tight text-balance sm:text-4xl lg:text-5xl">
                  {person.name}
                </h1>
                {person.enName ? (
                  <p className="text-base font-medium text-muted-foreground">
                    {person.enName}
                  </p>
                ) : null}
              </div>

              <p className="max-w-3xl text-base leading-relaxed text-pretty text-muted-foreground">
                {buildPersonSummary(person)}
              </p>

              {details.length > 0 ? (
                <dl className="grid gap-x-8 gap-y-3 rounded-2xl border bg-card/60 p-4 sm:grid-cols-2 lg:max-w-2xl">
                  {details.map((detail) => (
                    <div key={detail.label} className="flex flex-col gap-0.5">
                      <dt className="text-xs text-muted-foreground">{detail.label}</dt>
                      <dd className="text-sm font-medium">{detail.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}

              {person.facts.length > 0 ? (
                <div className="flex max-w-3xl flex-col gap-2">
                  <h2 className="font-display text-lg font-bold">Факты</h2>
                  <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed text-muted-foreground marker:text-primary">
                    {person.facts.map((fact) => (
                      <li key={fact}>{fact}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="container py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1.5">
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Фильмография
            </h2>
            <p className="text-sm text-muted-foreground sm:text-base">
              Фильмы и сериалы с участием: {person.name}
            </p>
          </div>
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">
              {filmography.totalCount}
            </span>{" "}
            {worksLabel}
          </p>
        </div>

        {filmography.items.length > 0 ? (
          <>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {filmography.items.map((item, index) => (
                <li key={item.id}>
                  <PersonFilmographyCard
                    item={item}
                    typeLabel={TYPE_LABEL[item.type]}
                    priority={index < 5}
                  />
                </li>
              ))}
            </ul>

            <MediaPagination
              page={filmography.page}
              totalPages={filmography.totalPages}
              variant="lg"
            />
          </>
        ) : (
          <Empty className="border border-dashed">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <IconMovieOff />
              </EmptyMedia>
              <EmptyTitle>Фильмография пока пуста</EmptyTitle>
              <EmptyDescription>
                В каталоге пока нет фильмов и сериалов с участием этой персоны.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Link to="/" className={buttonLinkClass({ variant: "outline" })}>
                На главную
              </Link>
            </EmptyContent>
          </Empty>
        )}
      </section>
    </div>
  )
}
