import type { MediaPlayerContext } from "../../model/types"
import type { MediaPlayerSource, PlayerProvider } from "./types"

const DEFAULT_TURBO_API_URL = "https://api.turbo.ms/v1"
const DEFAULT_TURBO_SITE_ID = "504"
const REQUEST_TIMEOUT_MS = 5000
const CACHE_TTL_MS = 24 * 60 * 60 * 1000
const CACHE_MISS_TTL_MS = 60 * 60 * 1000
const MAX_CACHE_ENTRIES = 3000

type CacheEntry = {
  expiresAt: number
  source: MediaPlayerSource | null
}

const cache = new Map<number, CacheEntry>()

function getToken(): string {
  return process.env.TURBO_API_TOKEN?.trim() ?? ""
}

function getApiUrl(): string {
  return (process.env.TURBO_API_URL?.trim() || DEFAULT_TURBO_API_URL).replace(/\/+$/, "")
}

function getSiteId(): string {
  return process.env.TURBO_SITE_ID?.trim() || DEFAULT_TURBO_SITE_ID
}

function extractSource(payload: unknown): MediaPlayerSource | null {
  if (typeof payload !== "object" || payload === null) return null

  const data: unknown = (payload as { data?: unknown }).data
  if (!Array.isArray(data)) return null

  const items: unknown[] = data
  for (const item of items) {
    if (typeof item !== "object" || item === null || !("embed_url" in item)) {
      continue
    }

    const embedUrl = item.embed_url
    if (typeof embedUrl !== "string" || !embedUrl.trim()) continue

    try {
      const url = new URL(embedUrl)
      const host = url.hostname.toLowerCase()
      if (url.protocol !== "https:") continue
      if (host !== "obrut.show" && !host.endsWith(".obrut.show")) continue
      if (!url.pathname.startsWith("/embed/")) continue
      return { kind: "iframe", url: url.toString() }
    } catch {
      continue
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
  siteId: string,
): Promise<MediaPlayerSource | null> {
  const url = new URL(`${apiUrl}/content/titles`)
  url.searchParams.set("site_id", siteId)
  url.searchParams.set("kinopoisk_id", String(kinopoiskId))

  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })

  if (response.status === 404) return null
  if (!response.ok) {
    throw new Error(`Turbo API responded with status ${response.status}`)
  }

  const payload: unknown = await response.json()
  return extractSource(payload)
}

export const turboProvider: PlayerProvider = {
  id: "turbo",
  name: "Turbo",
  async resolve({ kinopoiskId }: MediaPlayerContext): Promise<MediaPlayerSource[]> {
    if (!Number.isSafeInteger(kinopoiskId) || kinopoiskId <= 0) return []

    const token = getToken()
    if (!token) return []

    const cached = cache.get(kinopoiskId)
    if (cached && cached.expiresAt > Date.now()) {
      return cached.source ? [cached.source] : []
    }

    try {
      const source = await fetchSource(kinopoiskId, token, getApiUrl(), getSiteId())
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
