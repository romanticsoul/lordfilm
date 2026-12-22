import { IconPlayerPlayFilled } from "@tabler/icons-react"

import type { KinoboxPlayer, Media } from "@entities/media"

import { AppImage } from "@shared/ui/image"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@shared/ui/tabs"

type WatchPlayerProps = {
  media: Media
  players: KinoboxPlayer[]
}

export function WatchPlayer({ media, players }: WatchPlayerProps) {
  // Как в movie-site: последний источник Kinobox часто нерабочий.
  const visiblePlayers = players.length > 1 ? players.slice(0, -1) : players

  if (visiblePlayers.length === 0) {
    return <PlayerFallback media={media} />
  }

  const tabs = visiblePlayers.map((player, index) => ({
    id: player.id,
    url: player.url,
    name: player.name,
    value: `player-${player.id}`,
    label: index === 0 ? "Смотреть онлайн" : `Плеер ${index + 1}`,
  }))

  return (
    <Tabs defaultValue={tabs[0].value} className="gap-4">
      <div className="-mb-2 no-scrollbar overflow-x-auto pb-2">
        <TabsList variant="line">
          {tabs.map((player) => (
            <TabsTrigger key={player.value} value={player.value}>
              {player.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {tabs.map((player, index) => (
        <TabsContent key={player.value} value={player.value}>
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl border bg-black">
            {/* eslint-disable-next-line react/iframe-missing-sandbox -- плееры Kinobox требуют полноценный iframe */}
            <iframe
              src={player.url}
              title={`Плеер для просмотра: ${media.title} (${player.name})`}
              className="absolute inset-0 size-full"
              allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
              allowFullScreen
              loading={index === 0 ? "eager" : "lazy"}
            />
          </div>
        </TabsContent>
      ))}
    </Tabs>
  )
}

function PlayerFallback({ media }: { media: Media }) {
  return (
    <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-2xl border bg-black">
      <AppImage
        src={media.backdrop}
        alt=""
        imageVariant="backdrop"
        width={1600}
        height={900}
        sizes="(min-width: 1280px) 1216px, 100vw"
        className="absolute inset-0 size-full object-cover opacity-25"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/60" />

      <div className="relative z-10 flex max-w-md flex-col items-center gap-3 px-6 text-center text-white">
        <span className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl">
          <IconPlayerPlayFilled className="size-7" />
        </span>
        <p className="font-display text-lg font-bold">Плееры временно недоступны</p>
        <p className="text-sm leading-relaxed text-pretty text-white/65">
          Не удалось загрузить источники видео. Попробуйте обновить страницу позже.
        </p>
      </div>
    </div>
  )
}
