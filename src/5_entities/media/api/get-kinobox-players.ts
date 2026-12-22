import type { KinoboxPlayer } from "../model/types"

import { kinoboxPlayersServerFn } from "./kinobox-server-fns"

export function getKinoboxPlayers(kinopoiskId: number): Promise<KinoboxPlayer[]> {
  return kinoboxPlayersServerFn({ data: { kinopoiskId } })
}
