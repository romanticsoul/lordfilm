import { IconArrowRight, IconChevronLeft, IconChevronRight } from "@tabler/icons-react"
import { Link } from "@tanstack/react-router"

import { cn } from "@shared/lib/utils"
import { Button } from "@shared/ui/button"
import { buttonLinkClass } from "@shared/ui/button-link"
import { Carousel, CarouselContent, CarouselItem, useCarousel } from "@shared/ui/carousel"
import { SectionHeading } from "@shared/ui/section-heading"

import type { Media } from "../model/types"

import { MediaCard } from "./media-card"

type MediaCarouselProps = {
  title: string
  description?: string
  items: Media[]
  moreCollection?: string
  ranked?: boolean
  priorityCount?: number
  className?: string
}

export function MediaCarousel({
  title,
  description,
  items,
  moreCollection,
  ranked = false,
  priorityCount = 0,
  className,
}: MediaCarouselProps) {
  if (items.length === 0) return null

  return (
    <section className={cn("container py-7", className)} aria-label={title}>
      <Carousel opts={{ align: "start", containScroll: "trimSnaps" }} className="w-full">
        <SectionHeading
          title={title}
          description={description}
          className="mb-4"
          action={
            <>
              {moreCollection ? (
                <Link
                  to="/$collection"
                  params={{ collection: moreCollection }}
                  className={buttonLinkClass({
                    variant: "ghost",
                    size: "sm",
                    className: "hidden sm:inline-flex",
                  })}
                >
                  Смотреть все
                  <IconArrowRight data-icon="inline-end" />
                </Link>
              ) : null}
              <CarouselControls />
            </>
          }
        />

        <CarouselContent className="-ml-4 py-1">
          {items.map((media, index) => (
            <CarouselItem
              key={media.id}
              className="basis-[68%] pl-4 sm:basis-1/3 md:basis-1/4 lg:basis-1/5"
            >
              <MediaCard
                media={media}
                rank={ranked ? (media.top10 ?? index + 1) : undefined}
                priority={index < priorityCount}
                sizes="(min-width: 1024px) 20vw, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 68vw"
              />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </section>
  )
}

function CarouselControls() {
  const { scrollPrev, scrollNext, canScrollPrev, canScrollNext } = useCarousel()

  return (
    <div className="flex items-center gap-1.5">
      <Button
        variant="outline"
        size="icon-sm"
        aria-label="Прокрутить назад"
        disabled={!canScrollPrev}
        onClick={scrollPrev}
      >
        <IconChevronLeft />
      </Button>
      <Button
        variant="outline"
        size="icon-sm"
        aria-label="Прокрутить вперёд"
        disabled={!canScrollNext}
        onClick={scrollNext}
      >
        <IconChevronRight />
      </Button>
    </div>
  )
}
