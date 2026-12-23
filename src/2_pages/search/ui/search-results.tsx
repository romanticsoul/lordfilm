import { Link } from "@tanstack/react-router"

import { MediaGrid, type MediaQueryParams, type MediaResponse } from "@entities/media"
import { MediaPagination } from "@features/media-pagination"
import { pluralize } from "@shared/lib/pluralize"
import { buttonLinkClass } from "@shared/ui/button-link"

type SearchResultsProps = {
  query: MediaQueryParams
  response: MediaResponse
}

export function SearchResults({ query, response }: SearchResultsProps) {
  const hasFilters =
    query.q !== "" ||
    query.genre !== null ||
    (query.year !== null && query.year !== "all") ||
    query.region !== null ||
    query.sort !== "default"

  const title = query.q ? `Результаты по запросу «${query.q}»` : "Наша коллекция"

  const countLabel = `${response.totalCount} ${pluralize(response.totalCount, ["тайтл", "тайтла", "тайтлов"])}`

  return (
    <div className="container">
      <MediaGrid
        title={title}
        description={countLabel}
        items={response.items}
        priorityCount={5}
        emptyTitle={
          query.q ? `По запросу «${query.q}» ничего не нашлось` : "Ничего не найдено"
        }
        emptyDescription="Попробуйте изменить запрос, выбрать другой жанр или сбросить фильтры."
        emptyAction={
          hasFilters ? (
            <Link to="/search" className={buttonLinkClass({ variant: "outline" })}>
              Сбросить поиск
            </Link>
          ) : undefined
        }
      />

      <MediaPagination
        page={response.page}
        totalPages={response.totalPages}
        variant="lg"
      />
    </div>
  )
}
