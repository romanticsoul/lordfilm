import type { MediaPlayer, MediaPlayerContext, MediaPlayerEmbed } from "../../model/types"
import type { MediaPlayerSource, PlayerProvider } from "./types"

import { turboProvider } from "./turbo.server"
import { vibixProvider } from "./vibix.server"

// Порядок провайдеров задаёт порядок вкладок плеера.
// Vibix — основной источник, Turbo остаётся запасным fallback.
const providers: readonly PlayerProvider[] = [vibixProvider, turboProvider]

const EMBED_TYPES = new Set(["movie", "series", "kp", "imdb"])

function isPlayableUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === "https:" || url.protocol === "http:"
  } catch {
    return false
  }
}

function normalizeEmbed(embed: MediaPlayerEmbed): MediaPlayerEmbed | null {
  const publisherId = embed.publisherId.trim()
  const contentId = embed.contentId.trim()
  if (!publisherId || !contentId || !EMBED_TYPES.has(embed.contentType)) {
    return null
  }
  return { publisherId, contentType: embed.contentType, contentId }
}

function sourceKey(source: MediaPlayerSource): string | null {
  if (source.kind === "iframe") {
    const url = source.url.trim()
    return url && isPlayableUrl(url) ? `iframe:${url}` : null
  }

  const embed = normalizeEmbed(source.embed)
  return embed
    ? `embed:${embed.publisherId}:${embed.contentType}:${embed.contentId}`
    : null
}

export async function resolveMediaPlayers(
  context: MediaPlayerContext,
): Promise<MediaPlayer[]> {
  const results = await Promise.allSettled(
    providers.map(async (provider) => ({
      provider,
      sources: await provider.resolve(context),
    })),
  )

  const players: MediaPlayer[] = []
  const seenSources = new Set<string>()

  for (const result of results) {
    if (result.status === "rejected") {
      if (process.env.NODE_ENV !== "production") {
        console.warn("[players] Провайдер не смог подготовить плеер:", result.reason)
      }
      continue
    }

    const { provider, sources } = result.value
    for (const source of sources) {
      const key = sourceKey(source)
      if (!key || seenSources.has(key)) continue

      seenSources.add(key)

      if (source.kind === "iframe") {
        players.push({
          id: players.length + 1,
          provider: provider.id,
          name: provider.name,
          kind: "iframe",
          url: source.url.trim(),
        })
        continue
      }

      const embed = normalizeEmbed(source.embed)
      if (!embed) continue

      players.push({
        id: players.length + 1,
        provider: provider.id,
        name: provider.name,
        kind: "embed",
        embed,
      })
    }
  }

  return players
}
