import {
  IconChevronLeft,
  IconChevronRight,
  IconInfoCircle,
  IconPlayerPlayFilled,
  IconTrendingUp,
} from "@tabler/icons-react"
import { Link } from "@tanstack/react-router"
import Autoplay from "embla-carousel-autoplay"
import { useEffect, useState } from "react"

import { type Media, MediaAgeBadge, MediaRatingBadge, TYPE_LABEL } from "@entities/media"
import { cn } from "@shared/lib/utils"
import { Badge } from "@shared/ui/badge"
import { Button } from "@shared/ui/button"
import { buttonLinkClass } from "@shared/ui/button-link"
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@shared/ui/carousel"
import { AppImage } from "@shared/ui/image"

type HeroCarouselProps = {
  items: Media[]
}

export function HeroCarousel({ items }: HeroCarouselProps) {
  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)
  const [plugins] = useState(() => [
    Autoplay({
      delay: 7000,
      stopOnInteraction: false,
      stopOnMouseEnter: true,
    }),
  ])

  useEffect(() => {
    if (!api) return undefined

    const updateCurrent = () => setCurrent(api.selectedScrollSnap())

    updateCurrent()
    api.on("select", updateCurrent)
    api.on("reInit", updateCurrent)

    return () => {
      api.off("select", updateCurrent)
      api.off("reInit", updateCurrent)
    }
  }, [api])

  if (items.length === 0) return null

  return (
    <section className="container pt-4 sm:pt-6" aria-label="Популярное сейчас">
      <Carousel
        setApi={setApi}
        opts={{ loop: true, align: "start" }}
        plugins={plugins}
        className="overflow-hidden rounded-3xl ring-1 ring-foreground/10"
      >
        <CarouselContent className="-ml-0">
          {items.map((media, index) => (
            <CarouselItem key={media.id} className="pl-0">
              <HeroSlide media={media} priority={index === 0} />
            </CarouselItem>
          ))}
        </CarouselContent>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-center justify-between gap-4 px-5 pb-5 sm:px-8 sm:pb-7 lg:px-12">
          <div className="pointer-events-auto flex items-center gap-2">
            {items.map((item, index) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Слайд ${index + 1}: ${item.title}`}
                aria-current={index === current}
                onClick={() => api?.scrollTo(index)}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  index === current
                    ? "w-10 bg-primary"
                    : "w-4 bg-white/35 hover:bg-white/60",
                )}
              />
            ))}
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <span className="mr-1 font-display text-[11px] font-bold text-white/60">
              {String(current + 1).padStart(2, "0")} /{" "}
              {String(items.length).padStart(2, "0")}
            </span>
            <Button
              variant="secondary"
              size="icon-sm"
              aria-label="Предыдущий слайд"
              onClick={() => api?.scrollPrev()}
            >
              <IconChevronLeft />
            </Button>
            <Button
              variant="secondary"
              size="icon-sm"
              aria-label="Следующий слайд"
              onClick={() => api?.scrollNext()}
            >
              <IconChevronRight />
            </Button>
          </div>
        </div>
      </Carousel>
    </section>
  )
}

function HeroSlide({ media, priority }: { media: Media; priority: boolean }) {
  return (
    <div className="relative min-h-[540px] overflow-hidden bg-black sm:min-h-[580px] lg:min-h-[640px]">
      <AppImage
        src={media.backdrop}
        alt=""
        imageVariant="backdrop"
        width={1600}
        height={900}
        priority={priority}
        sizes="(min-width: 1280px) 1216px, 100vw"
        className="absolute inset-0 size-full object-cover opacity-85"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-black/15" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-black/45" />

      <div className="relative z-10 flex h-full min-h-[inherit] flex-col justify-end gap-4 px-5 pt-16 pb-24 sm:px-8 sm:pb-28 lg:px-12 lg:pb-32">
        <div className="flex flex-wrap items-center gap-2">
          {media.top10 ? (
            <Badge className="h-6 gap-1 px-2.5 text-xs">
              <IconTrendingUp />№ {media.top10} в топе
            </Badge>
          ) : null}
          <MediaRatingBadge rating={media.ratingAverage} />
          <MediaAgeBadge age={media.ageRating} />
          <span className="text-sm font-medium text-white/75">
            {[
              String(media.year),
              TYPE_LABEL[media.type],
              media.genres.slice(0, 2).join(", "),
            ]
              .filter(Boolean)
              .join(" · ")}
          </span>
        </div>

        <h2 className="max-w-3xl font-display text-4xl leading-[0.95] font-black tracking-tight text-balance text-white sm:text-5xl lg:text-6xl">
          {media.title}
        </h2>

        {media.shortDescription ? (
          <p className="line-clamp-3 max-w-xl text-sm leading-relaxed text-pretty text-white/75 sm:text-base">
            {media.shortDescription}
          </p>
        ) : null}

        <div className="mt-1 flex flex-wrap items-center gap-3">
          <Link
            to="/watch/$slug"
            params={{ slug: media.slug }}
            hash="player"
            className={buttonLinkClass({ size: "lg", className: "px-5" })}
          >
            <IconPlayerPlayFilled data-icon="inline-start" />
            Смотреть
          </Link>
          <Link
            to="/watch/$slug"
            params={{ slug: media.slug }}
            className={buttonLinkClass({ size: "lg", variant: "secondary" })}
          >
            <IconInfoCircle data-icon="inline-start" />
            Подробнее
          </Link>
        </div>
      </div>
    </div>
  )
}
