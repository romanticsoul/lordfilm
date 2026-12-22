import { type Media, MediaGrid } from "@entities/media"
import { Badge } from "@shared/ui/badge"

import { getWatchPlayerHeading } from "../model/seo"
import { WatchDetails } from "./watch-details"
import { WatchInfo } from "./watch-info"
import { WatchPlayer } from "./watch-player"

type WatchPageProps = {
  media: Media
  similar: Media[]
}

export function WatchPage({ media, similar }: WatchPageProps) {
  return (
    <div className="pb-10">
      <WatchDetails media={media} hasSimilar={similar.length > 0} />

      <WatchInfo media={media} />

      <section
        id="player"
        className="container scroll-mt-20 py-6"
        aria-labelledby="player-heading"
      >
        <div className="mb-5 flex flex-col gap-1.5">
          <h2
            id="player-heading"
            className="font-display text-xl leading-tight font-bold tracking-tight text-balance sm:text-2xl"
          >
            {getWatchPlayerHeading(media)}
          </h2>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="max-w-2xl text-sm text-pretty text-muted-foreground">
              Плеер появится в следующих версиях LORDFILM — источники видео ещё
              подключаются.
            </p>
            <Badge variant="outline">Скоро</Badge>
          </div>
        </div>
        <WatchPlayer media={media} />
      </section>

      {similar.length > 0 ? (
        <div id="similar" className="container scroll-mt-20">
          <MediaGrid
            title="Смотрите также"
            description="Подобрали то, что может вам понравиться"
            items={similar}
            priorityCount={5}
          />
        </div>
      ) : null}
    </div>
  )
}
