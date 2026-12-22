import type { MediaPlayer, MediaPlayerContext } from "../../model/types"
import type { PlayerProvider } from "./types"

import { turboProvider } from "./turbo.server"

// Порядок провайдеров задаёт порядок вкладок плеера.
// Чтобы подключить новый плеер, добавьте его провайдер в этот список.
const providers: readonly PlayerProvider[] = [turboProvider]

function isPlayableUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === "https:" || url.protocol === "http:"
  } catch {
    return false
  }
}

export async function resolveMediaPlayers(
  context: MediaPlayerContext,
): Promise<MediaPlayer[]> {
  const results = await Promise.allSettled(
    providers.map(async (provider) => ({
      provider,
      urls: await provider.resolve(context),
    })),
  )

  const players: MediaPlayer[] = []
  const seenUrls = new Set<string>()

  for (const result of results) {
    if (result.status === "rejected") {
      if (process.env.NODE_ENV !== "production") {
        console.warn("[players] Провайдер не смог подготовить плеер:", result.reason)
      }
      continue
    }

    const { provider, urls } = result.value
    for (const rawUrl of urls) {
      const url = rawUrl.trim()
      if (!url || seenUrls.has(url) || !isPlayableUrl(url)) continue

      seenUrls.add(url)
      players.push({
        id: players.length + 1,
        provider: provider.id,
        name: provider.name,
        url,
      })
    }
  }

  return players
}
