import { IconAdjustmentsHorizontal, IconX } from "@tabler/icons-react"
import { useNavigate } from "@tanstack/react-router"
import { useTransition } from "react"

import {
  GENRE_OPTIONS,
  type MediaQueryParams,
  queryToMediaSearch,
  REGION_OPTIONS,
  SORT_OPTIONS,
  YEAR_OPTIONS,
} from "@entities/media"
import { cn } from "@shared/lib/utils"
import { Button } from "@shared/ui/button"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@shared/ui/select"
import { Skeleton } from "@shared/ui/skeleton"
import { Spinner } from "@shared/ui/spinner"

const GENRE_ITEMS = [{ value: "all", label: "Все жанры" }, ...GENRE_OPTIONS]

const SORT_ITEMS = SORT_OPTIONS.map(({ value, label }) => ({ value, label }))

const YEAR_ITEMS = YEAR_OPTIONS.map(({ value, label }) => ({ value, label }))

const REGION_ITEMS = [
  { value: "all", label: "Все регионы" },
  ...REGION_OPTIONS.map(({ value, label }) => ({ value, label })),
]

type CollectionFiltersProps = {
  query: MediaQueryParams
  showRegion?: boolean
  genreLabel?: string
  yearLabel?: string
  onQueryChange?: (
    updates: Partial<Pick<MediaQueryParams, "genre" | "year" | "region" | "sort">>,
  ) => void
  onReset?: () => void
  className?: string
}

export function CollectionFilters({
  query,
  showRegion = true,
  genreLabel,
  yearLabel,
  onQueryChange,
  onReset,
  className,
}: CollectionFiltersProps) {
  const navigate = useNavigate()
  const [isPending, startTransition] = useTransition()
  const activeGenre = query.genre
  const genreItems =
    activeGenre && !GENRE_OPTIONS.some((option) => option.value === activeGenre)
      ? [
          GENRE_ITEMS[0],
          ...GENRE_OPTIONS,
          { value: activeGenre, label: genreLabel ?? activeGenre },
        ]
      : GENRE_ITEMS
  const yearItems =
    query.year && !YEAR_OPTIONS.some((option) => option.value === query.year)
      ? [...YEAR_ITEMS, { value: query.year, label: yearLabel ?? query.year }]
      : YEAR_ITEMS

  const hasActiveFilters =
    activeGenre !== null ||
    (query.year !== null && query.year !== "all") ||
    query.region !== null ||
    query.country !== null ||
    query.sort !== "default"

  function updateQuery(
    overrides: Partial<Pick<MediaQueryParams, "genre" | "year" | "region" | "sort">>,
  ) {
    if (onQueryChange) {
      onQueryChange(overrides)
      return
    }
    const nextSearch = queryToMediaSearch({ ...query, ...overrides, page: 1 })

    startTransition(async () => {
      await navigate({
        to: ".",
        search: nextSearch,
        resetScroll: false,
      })
    })
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-2.5 rounded-2xl border bg-card/70 p-3 shadow-sm sm:flex-row sm:flex-wrap sm:items-center",
        className,
      )}
    >
      <div className="hidden items-center gap-2 pr-1 text-sm font-medium text-muted-foreground lg:flex">
        <IconAdjustmentsHorizontal className="size-4" />
        Фильтры
      </div>

      <Select
        items={genreItems}
        value={activeGenre ?? "all"}
        onValueChange={(value) => {
          if (typeof value !== "string") return
          updateQuery({ genre: value === "all" ? null : value })
        }}
      >
        <SelectTrigger
          aria-label="Фильтр по жанру"
          className="w-full sm:w-auto sm:min-w-40"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {genreItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>

      <Select
        items={yearItems}
        value={query.year ?? "all"}
        onValueChange={(value) => {
          if (typeof value !== "string") return
          updateQuery({ year: value === "all" ? null : value })
        }}
      >
        <SelectTrigger
          aria-label="Фильтр по году выхода"
          className="w-full sm:w-auto sm:min-w-40"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {yearItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>

      {showRegion ? (
        <Select
          items={REGION_ITEMS}
          value={query.region ?? "all"}
          onValueChange={(value) => {
            if (typeof value !== "string") return
            const region =
              value === "all"
                ? null
                : (REGION_OPTIONS.find((option) => option.value === value)?.value ?? null)
            updateQuery({ region })
          }}
        >
          <SelectTrigger
            aria-label="Фильтр по региону"
            className="w-full sm:w-auto sm:min-w-56"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {REGION_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      ) : null}

      <Select
        items={SORT_ITEMS}
        value={query.sort}
        onValueChange={(value) => {
          if (typeof value !== "string") return
          const sort = SORT_OPTIONS.find((option) => option.value === value)?.value
          if (sort) updateQuery({ sort })
        }}
      >
        <SelectTrigger aria-label="Сортировка" className="w-full sm:w-auto sm:min-w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {SORT_ITEMS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>

      <div className="hidden flex-1 sm:block" />

      <div className="flex items-center justify-end gap-2">
        <Spinner
          aria-label="Применяем фильтры"
          className={cn("text-muted-foreground", !isPending && "invisible")}
        />
        <Button
          variant="ghost"
          size="sm"
          disabled={!hasActiveFilters || isPending}
          onClick={() => {
            if (onReset) {
              onReset()
              return
            }
            updateQuery({
              genre: null,
              year: null,
              region: null,
              sort: "default",
            })
          }}
        >
          <IconX data-icon="inline-start" />
          Сбросить
        </Button>
      </div>
    </div>
  )
}

export function CollectionFiltersSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2.5 rounded-2xl border bg-card/70 p-3 shadow-sm sm:flex-row sm:items-center",
        className,
      )}
      aria-hidden
    >
      <Skeleton className="h-9 w-full sm:w-40" />
      <Skeleton className="h-9 w-full sm:w-40" />
      <Skeleton className="h-9 w-full sm:w-56" />
      <Skeleton className="h-9 w-full sm:w-44" />
    </div>
  )
}
