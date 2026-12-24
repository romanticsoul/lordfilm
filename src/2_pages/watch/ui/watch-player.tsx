import {
  IconMaximize,
  IconMinimize,
  IconPictureInPicture,
  IconPictureInPictureOff,
  IconPlayerPlayFilled,
} from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

import type { Media, MediaPlayer } from "@entities/media"

import { cn } from "@shared/lib/utils"
import { AppImage } from "@shared/ui/image"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@shared/ui/tabs"

type WatchPlayerProps = {
  media: Media
  players: MediaPlayer[]
}

type PlayerFrameProps = {
  media: Media
  player: Pick<MediaPlayer, "name" | "url">
  eager?: boolean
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
          <PlayerFrame media={media} player={player} eager={index === 0} />
        </TabsContent>
      ))}
    </Tabs>
  )
}

function PlayerFrame({ media, player, eager = false }: PlayerFrameProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [nativeFullscreen, setNativeFullscreen] = useState(false)
  const [fallbackFullscreen, setFallbackFullscreen] = useState(false)
  const [isMini, setIsMini] = useState(false)
  const isFullscreen = nativeFullscreen || fallbackFullscreen

  useEffect(() => {
    const handleFullscreenChange = () => {
      const isActive = document.fullscreenElement === containerRef.current
      setNativeFullscreen(isActive)
      if (isActive) setFallbackFullscreen(false)
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange)
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange)
  }, [])

  useEffect(() => {
    if (!fallbackFullscreen) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFallbackFullscreen(false)
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [fallbackFullscreen])

  async function toggleFullscreen() {
    const container = containerRef.current
    if (!container) return

    if (nativeFullscreen) {
      try {
        await document.exitFullscreen()
      } catch {
        // Выход из полноэкранного режима уже произошёл.
      }
      return
    }

    if (fallbackFullscreen) {
      setFallbackFullscreen(false)
      return
    }

    if (typeof container.requestFullscreen === "function") {
      try {
        await container.requestFullscreen()
        return
      } catch {
        // Например, iOS Safari не умеет разворачивать произвольный контейнер —
        // используем полноэкранный CSS-фолбэк.
      }
    }

    setFallbackFullscreen(true)
  }

  return (
    <div
      ref={containerRef}
      data-player-mode={isFullscreen ? "fullscreen" : isMini ? "mini" : "normal"}
      className={cn(
        "overflow-hidden border bg-black",
        isFullscreen
          ? "fixed inset-0 z-100 size-full rounded-none border-0"
          : isMini
            ? "fixed right-4 bottom-4 z-70 aspect-video w-[min(380px,calc(100vw-2rem))] rounded-2xl border-white/15 shadow-2xl ring-1 shadow-black/60 ring-black/40 sm:right-6 sm:bottom-6"
            : "relative aspect-video w-full rounded-2xl",
      )}
    >
      {/* eslint-disable-next-line react/iframe-missing-sandbox -- плееры требуют полноценный iframe */}
      <iframe
        src={player.url}
        title={`Плеер для просмотра: ${media.title} (${player.name})`}
        className="absolute inset-0 size-full"
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
        allowFullScreen
        loading={eager ? "eager" : "lazy"}
      />

      <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
        {isFullscreen ? null : (
          <PlayerControlButton
            label={isMini ? "Вернуть плеер на страницу" : "Мини-плеер"}
            text={isMini ? "Вернуть" : "Мини-плеер"}
            pressed={isMini}
            compact={isMini}
            icon={
              isMini ? (
                <IconPictureInPictureOff className="size-4" />
              ) : (
                <IconPictureInPicture className="size-4" />
              )
            }
            onClick={() => setIsMini((value) => !value)}
          />
        )}
        <PlayerControlButton
          label={
            isFullscreen
              ? "Выйти из полноэкранного режима"
              : "Включить полноэкранный режим"
          }
          text={isFullscreen ? "Выйти" : "Во весь экран"}
          pressed={isFullscreen}
          compact={isMini}
          icon={
            isFullscreen ? (
              <IconMinimize className="size-4" />
            ) : (
              <IconMaximize className="size-4" />
            )
          }
          onClick={() => {
            void toggleFullscreen()
          }}
        />
      </div>
    </div>
  )
}

type PlayerControlButtonProps = {
  label: string
  text: string
  icon: React.ReactNode
  pressed: boolean
  compact?: boolean
  onClick: () => void
}

function PlayerControlButton({
  label,
  text,
  icon,
  pressed,
  compact = false,
  onClick,
}: PlayerControlButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      onClick={onClick}
      className={cn(
        "inline-flex h-8 items-center justify-center gap-1.5 rounded-full border border-white/15 bg-black/65 text-xs font-medium text-white shadow-sm backdrop-blur-md transition-colors hover:bg-black/85 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none",
        compact ? "w-8 px-0" : "px-3",
      )}
    >
      {icon}
      {compact ? null : <span>{text}</span>}
    </button>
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
