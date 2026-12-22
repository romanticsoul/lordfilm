import { IconMovieOff } from "@tabler/icons-react"

import { cn } from "@shared/lib/utils"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@shared/ui/empty"
import { SectionHeading } from "@shared/ui/section-heading"

import type { Media } from "../model/types"

import { MediaCard } from "./media-card"

type MediaGridProps = {
  items: Media[]
  title?: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactNode
  emptyTitle?: string
  emptyDescription?: string
  emptyAction?: React.ReactNode
  priorityCount?: number
  className?: string
}

export function MediaGrid({
  items,
  title,
  description,
  action,
  emptyTitle = "Ничего не найдено",
  emptyDescription = "Попробуйте изменить фильтры или загляните в другую подборку.",
  emptyAction,
  priorityCount = 0,
  className,
}: MediaGridProps) {
  return (
    <section className={cn("py-6", className)}>
      {title ? (
        <SectionHeading title={title} description={description} action={action} />
      ) : null}

      {items.length > 0 ? (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {items.map((media, index) => (
            <li key={media.id}>
              <MediaCard media={media} priority={index < priorityCount} />
            </li>
          ))}
        </ul>
      ) : (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconMovieOff />
            </EmptyMedia>
            <EmptyTitle>{emptyTitle}</EmptyTitle>
            <EmptyDescription>{emptyDescription}</EmptyDescription>
          </EmptyHeader>
          {emptyAction ? <EmptyContent>{emptyAction}</EmptyContent> : null}
        </Empty>
      )}
    </section>
  )
}
