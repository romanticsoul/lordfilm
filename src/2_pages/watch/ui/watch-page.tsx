import { IconInfoCircle } from "@tabler/icons-react"

import { type Media, MediaGrid, type MediaPlayer } from "@entities/media"

import { getWatchPlayerHeading } from "../model/seo"
import { WatchDetails } from "./watch-details"
import { WatchInfo } from "./watch-info"
import { WatchPlayer } from "./watch-player"

type WatchPageProps = {
  media: Media
  similar: Media[]
  players: MediaPlayer[]
}

export function WatchPage({ media, similar, players }: WatchPageProps) {
  const playerHeading = getWatchPlayerHeading(media)
  return (
    <div className="pb-10">
      <WatchDetails media={media} hasSimilar={similar.length > 0} />

      <WatchInfo media={media} />

      <section
        id="player"
        className="container scroll-mt-20 py-6"
        aria-labelledby="player-heading"
      >
        <div className="mb-4 flex flex-col gap-2">
          <h2
            id="player-heading"
            className="font-display text-lg leading-snug font-bold tracking-tight text-balance sm:text-xl"
          >
            {playerHeading.lead}{" "}
            <span className="text-xs font-medium text-foreground/45 sm:text-sm">
              {playerHeading.meta}
            </span>
          </h2>
          <p className="flex items-start gap-2 text-sm text-muted-foreground">
            <IconInfoCircle
              className="mt-0.5 size-4 shrink-0 text-primary/80"
              aria-hidden="true"
            />
            <span className="text-pretty">
              {players.length > 1 ? (
                <>
                  Если возникли проблемы при просмотре — попробуйте другой плеер или{" "}
                  <span className="font-medium text-foreground/80">
                    включите или выключите VPN
                  </span>
                  . Реклама в плеерах не наша: относится к источникам видео.
                </>
              ) : (
                <>
                  Если видео не воспроизводится — попробуйте{" "}
                  <span className="font-medium text-foreground/80">
                    включить или выключить VPN
                  </span>
                  . Реклама в плеере не наша: относится к источнику видео.
                </>
              )}
            </span>
          </p>
        </div>
        <WatchPlayer media={media} players={players} />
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
