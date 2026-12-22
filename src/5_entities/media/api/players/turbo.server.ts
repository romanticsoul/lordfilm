import type { MediaPlayerContext } from "../../model/types"
import type { PlayerProvider } from "./types"

const DEFAULT_TURBO_EMBED_URL = "https://4b377be3.obrut.show/embed/yEjM"

function getTurboEmbedUrl(): string {
  return (process.env.TURBO_EMBED_URL?.trim() || DEFAULT_TURBO_EMBED_URL).replace(
    /\/+$/,
    "",
  )
}

// Turbo кодирует ID Кинопоиска в base64 без padding и разворачивает строку.
function encodeTurboContentId(kinopoiskId: number): string {
  const encoded = Buffer.from(String(kinopoiskId), "utf8")
    .toString("base64")
    .replace(/=+$/, "")

  let result = ""
  for (let index = encoded.length - 1; index >= 0; index -= 1) {
    result += encoded[index]
  }
  return result
}

export const turboProvider: PlayerProvider = {
  id: "turbo",
  name: "Turbo",
  resolve({ kinopoiskId }: MediaPlayerContext) {
    if (!Number.isSafeInteger(kinopoiskId) || kinopoiskId <= 0) return []

    const contentId = encodeTurboContentId(kinopoiskId)
    if (!contentId) return []

    return [`${getTurboEmbedUrl()}/content/${contentId}`]
  },
}
