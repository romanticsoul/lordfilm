import { IconPlayerPlayFilled } from "@tabler/icons-react"
import { useEffect, useRef } from "react"

import {
  type Media,
  type MediaPlayer,
  type MediaPlayerEmbed,
  VIBIX_PLAYER_THEME,
} from "@entities/media"
import { AppImage } from "@shared/ui/image"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@shared/ui/tabs"

type WatchPlayerProps = {
  media: Media
  players: MediaPlayer[]
}

type PlayerFrameProps = {
  media: Media
  player: MediaPlayer
  eager?: boolean
}

const VIBIX_SDK_SCRIPTS = [
  "https://graphicslab.io/sdk/v2/rendex-sdk.min.js",
  "https://alt.graphicslab.io/sdk/v2/rendex-sdk.min.js",
] as const

const TURBO_HELPER_URL = "https://s1obrut.github.io/helper.js"

function ensureTurboHelper(): void {
  if (document.querySelector(`script[src^="${TURBO_HELPER_URL}"]`)) return

  const script = document.createElement("script")
  script.async = true
  script.src = `${TURBO_HELPER_URL}?${Math.floor(Date.now() / 300_000)}`
  script.dataset.turboHelper = "true"
  document.head.appendChild(script)
}

function ensureVibixSdk(): void {
  for (const src of VIBIX_SDK_SCRIPTS) {
    if (document.querySelector(`script[src="${src}"]`)) continue

    const script = document.createElement("script")
    script.src = src
    script.async = true
    script.dataset.vibixSdk = src
    document.head.appendChild(script)
  }
}

function VibixEmbed({ media, embed }: { media: Media; embed: MediaPlayerEmbed }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { publisherId, contentType, contentId } = embed

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined

    const ins = document.createElement("ins")
    ins.setAttribute("data-publisher-id", publisherId)
    ins.setAttribute("data-type", contentType)
    ins.setAttribute("data-id", contentId)
    ins.setAttribute("data-design", VIBIX_PLAYER_THEME.design)
    ins.setAttribute("data-width", "100%")
    ins.setAttribute("data-height", "100%")
    if (VIBIX_PLAYER_THEME.noRewind) ins.setAttribute("data-norewind", "true")
    ins.style.display = "block"
    ins.style.width = "100%"
    ins.style.height = "100%"

    container.replaceChildren(ins)
    ensureVibixSdk()

    return () => {
      container.replaceChildren()
    }
  }, [publisherId, contentType, contentId])

  return (
    <div
      ref={containerRef}
      aria-label={`Плеер Vibix для просмотра: ${media.title}`}
      className="absolute inset-0 [&>iframe]:absolute [&>iframe]:inset-0 [&>iframe]:size-full [&>iframe]:border-0"
    />
  )
}

function PlayerFrame({ media, player, eager = false }: PlayerFrameProps) {
  useEffect(() => {
    if (player.provider === "turbo") ensureTurboHelper()
  }, [player.provider])

  return (
    <div
      data-player-provider={player.provider}
      data-player-kind={player.kind}
      className="relative aspect-video w-full overflow-hidden rounded-2xl border bg-black"
    >
      {player.kind === "iframe" ? (
        <>
          {/* eslint-disable-next-line react/iframe-missing-sandbox -- плееры требуют полноценный iframe */}
          <iframe
            src={player.url}
            title={`Плеер для просмотра: ${media.title} (${player.name})`}
            className="absolute inset-0 size-full"
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            allowFullScreen
            loading={eager ? "eager" : "lazy"}
          />
        </>
      ) : (
        <VibixEmbed media={media} embed={player.embed} />
      )}
    </div>
  )
}

export function WatchPlayer({ media, players }: WatchPlayerProps) {
  const firstPlayer = players[0]
  if (!firstPlayer) {
    return <PlayerFallback media={media} />
  }

  if (players.length === 1) {
    return <PlayerFrame media={media} player={firstPlayer} eager />
  }

  const tabs = players.map((player, index) => ({
    player,
    value: `player-${player.id}`,
    label: index === 0 ? "Смотреть онлайн" : `Плеер ${index + 1}`,
  }))

  return (
    <Tabs defaultValue={tabs[0].value} className="gap-4">
      <div className="-mb-2 no-scrollbar overflow-x-auto pb-2">
        <TabsList variant="line">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {tabs.map((tab, index) => (
        <TabsContent key={tab.value} value={tab.value}>
          <PlayerFrame media={media} player={tab.player} eager={index === 0} />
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
