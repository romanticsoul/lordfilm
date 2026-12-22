import {
  type MediaQueryParams,
  type MediaResponse,
  type MediaSearch,
} from "@entities/media"
import { CollectionFilters } from "@features/collection-filters"
import { SearchForm } from "@features/search-form"
import { Badge } from "@shared/ui/badge"

import { SearchResults } from "./search-results"

type SearchPageProps = {
  search: MediaSearch
  query: MediaQueryParams
  response: MediaResponse
}

export function SearchPage({ search, query, response }: SearchPageProps) {
  return (
    <div className="pb-10">
      <section className="relative overflow-hidden border-b bg-card/30">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-grid opacity-60"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 right-0 size-96 rounded-full bg-primary/15 blur-3xl"
        />

        <div className="relative container flex flex-col gap-5 pt-10 pb-8 sm:pt-14">
          <Badge variant="secondary" className="w-fit">
            Поиск по каталогу
          </Badge>
          <h1 className="max-w-3xl font-display text-3xl leading-[1.05] font-black tracking-tight text-balance sm:text-4xl lg:text-5xl">
            Поиск по всей коллекции
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-pretty text-muted-foreground">
            Исследуйте тысячи фильмов, сериалов, мультфильмов и аниме: от культовых хитов
            до свежих новинок. Находите уникальные истории для любого настроения.
          </p>

          <SearchForm defaultValue={search.q ?? ""} />
        </div>
      </section>

      <div className="container pt-6">
        <CollectionFilters query={query} />
      </div>

      <SearchResults query={query} response={response} />
    </div>
  )
}
