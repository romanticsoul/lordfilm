import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react"
import { Link } from "@tanstack/react-router"

import { cn } from "@shared/lib/utils"
import { buttonVariants } from "@shared/ui/button"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from "@shared/ui/pagination"

type MediaPaginationProps = {
  page: number
  totalPages: number
  className?: string
}

type PageItem = number | "ellipsis-start" | "ellipsis-end"

function getPageItems(page: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  if (page <= 4) {
    return [1, 2, 3, 4, 5, "ellipsis-end", totalPages]
  }

  if (page >= totalPages - 3) {
    return [
      1,
      "ellipsis-start",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ]
  }

  return [1, "ellipsis-start", page - 1, page, page + 1, "ellipsis-end", totalPages]
}

export function MediaPagination({ page, totalPages, className }: MediaPaginationProps) {
  if (totalPages <= 1) return null

  const currentPage = Math.min(Math.max(page, 1), totalPages)
  const items = getPageItems(currentPage, totalPages)
  const isFirstPage = currentPage <= 1
  const isLastPage = currentPage >= totalPages

  return (
    <Pagination className={cn("py-4", className)}>
      <PaginationContent className="flex-wrap">
        <PaginationItem>
          <Link
            to="."
            search={(prev) => ({
              ...prev,
              p: currentPage - 1 > 1 ? currentPage - 1 : undefined,
            })}
            aria-label="Предыдущая страница"
            aria-disabled={isFirstPage}
            className={cn(
              buttonVariants({ variant: "ghost", size: "default" }),
              "pl-2!",
              isFirstPage && "pointer-events-none opacity-50",
            )}
          >
            <IconChevronLeft data-icon="inline-start" />
            <span className="hidden sm:block">Назад</span>
          </Link>
        </PaginationItem>

        {items.map((item) =>
          typeof item === "number" ? (
            <PaginationItem key={item}>
              <Link
                to="."
                search={(prev) => ({
                  ...prev,
                  p: item > 1 ? item : undefined,
                })}
                aria-current={item === currentPage ? "page" : undefined}
                className={cn(
                  buttonVariants({
                    variant: item === currentPage ? "outline" : "ghost",
                    size: "icon",
                  }),
                )}
              >
                {item}
              </Link>
            </PaginationItem>
          ) : (
            <PaginationItem key={item}>
              <PaginationEllipsis />
            </PaginationItem>
          ),
        )}

        <PaginationItem>
          <Link
            to="."
            search={(prev) => ({
              ...prev,
              p: currentPage + 1 > 1 ? currentPage + 1 : undefined,
            })}
            aria-label="Следующая страница"
            aria-disabled={isLastPage}
            className={cn(
              buttonVariants({ variant: "ghost", size: "default" }),
              "pr-2!",
              isLastPage && "pointer-events-none opacity-50",
            )}
          >
            <span className="hidden sm:block">Вперёд</span>
            <IconChevronRight data-icon="inline-end" />
          </Link>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
