import { Link } from "@tanstack/react-router"

import {
  type MediaCollection,
  MediaGrid,
  type MediaQueryParams,
  type MediaResponse,
} from "@entities/media"
import { MediaPagination } from "@features/media-pagination"
import { pluralize } from "@shared/lib/pluralize"
import { buttonLinkClass } from "@shared/ui/button-link"

type CollectionResultsProps = {
  collection: MediaCollection
  query: MediaQueryParams
  response: MediaResponse
}

export function CollectionResults({
  collection,
  query,
  response,
}: CollectionResultsProps) {
  const hasActiveFilters =
    query.genre !== null ||
    (query.year !== null && query.year !== "all") ||
    query.region !== null ||
    query.country !== null ||
    query.sort !== "default"

  return (
    <div className="container">
      <div className="flex flex-wrap items-center justify-between gap-2 pt-6">
        <p className="text-sm text-muted-foreground">
          Найдено{" "}
          <span className="font-semibold text-foreground">{response.totalCount}</span>{" "}
          {pluralize(response.totalCount, ["тайтл", "тайтла", "тайтлов"])}
        </p>
        {response.totalPages > 1 ? (
          <p className="text-sm text-muted-foreground">
            Страница {response.page} из {response.totalPages}
          </p>
        ) : null}
      </div>

      <MediaGrid
        items={response.items}
        priorityCount={5}
        emptyTitle="В подборке пока пусто"
        emptyDescription={
          hasActiveFilters
            ? "Попробуйте изменить фильтры — возможно, подходящий тайтл ждёт вас в другом жанре, году или регионе."
            : "Здесь скоро появятся новые тайтлы."
        }
        emptyAction={
          hasActiveFilters ? (
            <Link
              to="/$collection"
              params={{ collection: collection.slug }}
              className={buttonLinkClass({ variant: "outline" })}
            >
              Сбросить фильтры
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
