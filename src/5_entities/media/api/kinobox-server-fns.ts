import { createServerFn } from "@tanstack/react-start"

import type { KinoboxPlayer } from "../model/types"

import { fetchKinoboxPlayers } from "./kinobox.server"

export const kinoboxPlayersServerFn = createServerFn({ method: "GET" })
  .validator((data: { kinopoiskId: number }) => ({
    kinopoiskId:
      Number.isSafeInteger(data?.kinopoiskId) && data.kinopoiskId > 0
        ? data.kinopoiskId
        : 0,
  }))
  .handler(async ({ data }): Promise<KinoboxPlayer[]> => {
    if (!data.kinopoiskId) return []
    return fetchKinoboxPlayers(data.kinopoiskId)
  })
