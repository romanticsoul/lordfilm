import { createServerFn } from "@tanstack/react-start"

import type { MediaPlayer, MediaPlayerContext, MediaType } from "../model/types"

import { resolveMediaPlayers } from "./players/core.server"

const MEDIA_TYPES: readonly MediaType[] = [
  "movie",
  "tv-series",
  "cartoon",
  "animated-series",
  "anime",
]

function normalizeMediaType(value: unknown): MediaType {
  return MEDIA_TYPES.find((type) => type === value) ?? "movie"
}

export const mediaPlayersServerFn = createServerFn({ method: "GET" })
  .validator((data: MediaPlayerContext) => ({
    kinopoiskId:
      Number.isSafeInteger(data?.kinopoiskId) && data.kinopoiskId > 0
        ? data.kinopoiskId
        : 0,
    title: typeof data?.title === "string" ? data.title.trim().slice(0, 300) : "",
    year:
      typeof data?.year === "number" && Number.isFinite(data.year) && data.year > 0
        ? Math.min(9999, Math.trunc(data.year))
        : 0,
    type: normalizeMediaType(data?.type),
    isSeries: typeof data?.isSeries === "boolean" ? data.isSeries : false,
  }))
  .handler(async ({ data }): Promise<MediaPlayer[]> => {
    if (!data.kinopoiskId) return []
    return resolveMediaPlayers(data)
  })
