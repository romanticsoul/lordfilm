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
        <div className="mb-5 flex flex-col gap-1.5">
          <h2
            id="player-heading"
            className="font-display text-xl leading-tight font-bold tracking-tight text-balance sm:text-2xl"
          >
            {playerHeading.lead}{" "}
            <span className="text-foreground/45">{playerHeading.meta}</span>
          </h2>
          <p className="max-w-3xl text-sm text-pretty text-muted-foreground">
            {players.length > 1
              ? "Если возникли проблемы при просмотре — попробуйте другой плеер или "
              : "Если возникли проблемы при воспроизведении — попробуйте "}
            <span className="font-medium text-foreground/80">
              включить или выключить VPN
            </span>
            .{" "}
            {players.length > 1
              ? "Реклама в плеерах не наша: она относится к источникам видео."
              : "Реклама в плеере не наша: она относится к источнику видео."}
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
