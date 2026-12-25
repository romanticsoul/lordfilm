import type { MediaPlayerContext, MediaPlayerEmbed } from "../../model/types"
import type { MediaPlayerSource, PlayerProvider } from "./types"

const DEFAULT_VIBIX_API_URL = "https://vibix.org/api/v1"
const REQUEST_TIMEOUT_MS = 5000
const CACHE_TTL_MS = 6 * 60 * 60 * 1000
const CACHE_MISS_TTL_MS = 30 * 60 * 1000
const MAX_CACHE_ENTRIES = 3000
const EMBED_TYPES = ["movie", "series", "kp", "imdb"] as const

type CacheEntry = {
  expiresAt: number
  source: MediaPlayerSource | null
}

const cache = new Map<number, CacheEntry>()

function getToken(): string {
  return process.env.VIBIX_API_TOKEN?.trim() ?? ""
}

function getApiUrl(): string {
  return (process.env.VIBIX_API_URL?.trim() || DEFAULT_VIBIX_API_URL).replace(/\/+$/, "")
}

function normalizeEmbedType(
  raw: string | undefined,
): MediaPlayerEmbed["contentType"] | null {
  if (!raw) return null
  const type = raw === "serial" ? "series" : raw
  return EMBED_TYPES.find((item) => item === type) ?? null
}

function parseEmbedCode(embedCode: string): MediaPlayerEmbed | null {
  const attributes = new Map<string, string>()
  for (const match of embedCode.matchAll(/data-([a-z-]+)="([^"]*)"/gi)) {
    const key = match[1]
    const value = match[2]
    if (key && value !== undefined) attributes.set(key, value)
  }

  const publisherId = attributes.get("publisher-id")?.trim()
  const contentType = normalizeEmbedType(attributes.get("type")?.trim())
  const contentId = attributes.get("id")?.trim()

  if (!publisherId || !contentType || !contentId) return null

  return { publisherId, contentType, contentId }
}

function extractSource(payload: unknown): MediaPlayerSource | null {
  if (typeof payload !== "object" || payload === null) return null

  const record = payload as { embed_code?: unknown; iframe_url?: unknown }

  if (typeof record.embed_code === "string") {
    const embed = parseEmbedCode(record.embed_code)
    if (embed) return { kind: "embed", embed }
  }

  if (typeof record.iframe_url === "string" && record.iframe_url.trim()) {
    try {
      const url = new URL(record.iframe_url)
      if (url.protocol === "https:" || url.protocol === "http:") {
        return { kind: "iframe", url: url.toString() }
      }
    } catch {
      return null
    }
  }

  return null
}

function remember(key: number, entry: CacheEntry): void {
  if (cache.size >= MAX_CACHE_ENTRIES && !cache.has(key)) {
    const oldestKey = cache.keys().next().value
    if (oldestKey !== undefined) cache.delete(oldestKey)
  }
  cache.set(key, entry)
}

async function fetchSource(
  kinopoiskId: number,
  token: string,
  apiUrl: string,
): Promise<MediaPlayerSource | null> {
  const response = await fetch(`${apiUrl}/publisher/videos/kp/${kinopoiskId}`, {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })

  if (response.status === 404) return null
  if (!response.ok) {
    throw new Error(`Vibix API responded with status ${response.status}`)
  }

  const payload: unknown = await response.json()
  return extractSource(payload)
}

export const vibixProvider: PlayerProvider = {
  id: "vibix",
  name: "Vibix",
  async resolve({ kinopoiskId }: MediaPlayerContext): Promise<MediaPlayerSource[]> {
    if (!Number.isSafeInteger(kinopoiskId) || kinopoiskId <= 0) return []

    const token = getToken()
    if (!token) return []

    const cached = cache.get(kinopoiskId)
    if (cached && cached.expiresAt > Date.now()) {
      return cached.source ? [cached.source] : []
    }

    try {
      const source = await fetchSource(kinopoiskId, token, getApiUrl())
      remember(kinopoiskId, {
        source,
        expiresAt: Date.now() + (source ? CACHE_TTL_MS : CACHE_MISS_TTL_MS),
      })
      return source ? [source] : []
    } catch (error) {
      if (cached?.source) return [cached.source]
      throw error
    }
  },
}
