import type { MediaPlayerContext } from "../../model/types"
import type { PlayerProvider } from "./types"

const DEFAULT_TURBO_EMBED_URL = "https://4b377be3.obrut.show/embed/yEjM"

function getTurboEmbedUrl(): string {
  return (process.env.TURBO_EMBED_URL?.trim() || DEFAULT_TURBO_EMBED_URL).replace(
    /\/+$/,
    "",
  )
}

export const turboProvider: PlayerProvider = {
  id: "turbo",
  name: "Turbo",
  resolve({ kinopoiskId }: MediaPlayerContext) {
    if (!Number.isSafeInteger(kinopoiskId) || kinopoiskId <= 0) return []

    return [`${getTurboEmbedUrl()}/kinopoisk/${kinopoiskId}`]
  },
}
