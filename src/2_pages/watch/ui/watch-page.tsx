import { type Media, MediaGrid } from "@entities/media"
import { Badge } from "@shared/ui/badge"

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

      <section id="player" className="container scroll-mt-20 py-6">
        <WatchPlayer media={media} />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-2xl text-sm text-pretty text-muted-foreground">
            Плеер появится в следующих версиях LORDFILM — источники видео ещё
            подключаются.
          </p>
          <Badge variant="outline">Скоро</Badge>
        </div>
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
