import { IconPlayerPlayFilled } from "@tabler/icons-react"

import type { Media } from "@entities/media"

import { AppImage } from "@shared/ui/image"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@shared/ui/tabs"

const PLAYERS = [
  { value: "player-1", label: "Смотреть онлайн", source: "Основной источник" },
  { value: "player-2", label: "Плеер 2", source: "Резервный источник" },
  { value: "player-3", label: "Плеер 3", source: "Альтернативный источник" },
] as const

type WatchPlayerProps = {
  media: Media
}

export function WatchPlayer({ media }: WatchPlayerProps) {
  return (
    <Tabs defaultValue={PLAYERS[0].value} className="gap-4">
      <TabsList variant="line">
        {PLAYERS.map((player) => (
          <TabsTrigger key={player.value} value={player.value}>
            {player.label}
          </TabsTrigger>
        ))}
      </TabsList>

      {PLAYERS.map((player) => (
        <TabsContent key={player.value} value={player.value}>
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
              <p className="font-display text-lg font-bold">Здесь будет плеер</p>
              <p className="text-sm leading-relaxed text-pretty text-white/65">
                {player.source}. Видео появится после подключения источников — пока это
                заглушка плеера.
              </p>
            </div>
          </div>
        </TabsContent>
      ))}
    </Tabs>
  )
}
