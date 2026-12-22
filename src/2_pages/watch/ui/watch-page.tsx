import { type Media, MediaGrid } from "@entities/media"
import { Badge } from "@shared/ui/badge"
import { SectionHeading } from "@shared/ui/section-heading"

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
        <SectionHeading
          title="Смотреть онлайн"
          description="Плеер появится в следующих версиях LORDFILM — источники видео ещё подключаются."
          action={<Badge variant="outline">Скоро</Badge>}
        />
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
