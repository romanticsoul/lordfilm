import type { KinoboxPlayer } from "../model/types"

const DEFAULT_KINOBOX_API_URL = "https://api.kinobox.tv"
const KINOBOX_TIMEOUT_MS = 3000
const PLAYERS_CACHE_TTL_MS = 10 * 60 * 1000
const EMPTY_CACHE_TTL_MS = 60 * 1000
const UNAVAILABLE_COOLDOWN_MS = 5 * 60 * 1000

// Настройки из movie-site: Turbo ставим первым и подменяем домен.
const KINOBOX_PLAYERS = {
  turbo: {
    position: 1,
    domain: "https://4b377be3.obrut.show/embed/yEjM",
  },
} as const

type PlayerConfig = {
  position: number
  domain?: string
}

type KinoboxPlayerResponse = {
  success?: boolean
  source?: string
  type?: string
  iframeUrl?: string | null
}

type KinoboxResponse = KinoboxPlayerResponse[] | { data?: KinoboxPlayerResponse[] }

type CachedPlayers = {
  players: KinoboxPlayer[]
  expiresAt: number
}

const playersCache = new Map<number, CachedPlayers>()
let unavailableUntil = 0

function getKinoboxApiUrl() {
  return (process.env.KINOBOX_API_URL?.trim() || DEFAULT_KINOBOX_API_URL).replace(
    /\/+$/,
    "",
  )
}

function normalizeSource(player: KinoboxPlayerResponse): string | null {
  const source = player.source ?? player.type
  return typeof source === "string" && source.trim() ? source.trim() : null
}

function getIframeUrl(iframeUrl: string, source: string): string {
  const config = Object.entries(KINOBOX_PLAYERS).find(
    ([key]) => key.toLowerCase() === source.toLowerCase(),
  )?.[1] as PlayerConfig | undefined

  let url = iframeUrl
  if (config?.domain) {
    const sourceLower = source.toLowerCase()
    const domain = config.domain.startsWith("//")
      ? `https:${config.domain}`
      : config.domain

    if (sourceLower === "alloha" || sourceLower === "cdnmovies") {
      url = url.replace(/^(https?:\/\/)[^/]+/, domain)
    } else if (sourceLower === "turbo") {
      url = url.replace(/^https:\/\/[^/]+\/embed\/[^/]+/, domain)
    } else if (sourceLower === "videocdn") {
      url = url.replace(/^(https?:\/\/[^/]+\/[^/]+)/, domain)
    }
  }

  try {
    return new URL(url, "https://kinobox.tv").toString()
  } catch {
    return url
  }
}

function sortPlayers(
  players: Array<KinoboxPlayerResponse & { source: string; iframeUrl: string }>,
) {
  const sorted: Array<
    (KinoboxPlayerResponse & { source: string; iframeUrl: string }) | undefined
  > = []
  const usedPositions = new Set<number>()

  for (const [source, config] of Object.entries(KINOBOX_PLAYERS)) {
    const player = players.find(
      (item) => item.source.toLowerCase() === source.toLowerCase(),
    )
    if (!player) continue
    const position = Math.max(0, config.position - 1)
    sorted[position] = player
    usedPositions.add(position)
  }

  const configuredSources = new Set(
    Object.keys(KINOBOX_PLAYERS).map((source) => source.toLowerCase()),
  )
  let currentIndex = 0

  for (const player of players) {
    if (configuredSources.has(player.source.toLowerCase())) continue
    while (sorted[currentIndex] || usedPositions.has(currentIndex)) {
      currentIndex += 1
    }
    sorted[currentIndex] = player
    usedPositions.add(currentIndex)
    currentIndex += 1
  }

  return sorted.filter((player) => player !== undefined)
}

async function loadKinoboxPlayers(kinopoiskId: number): Promise<KinoboxPlayer[]> {
  const url = new URL("/api/players", `${getKinoboxApiUrl()}/`)
  url.searchParams.set("kinopoisk", String(kinopoiskId))

  const response = await fetch(url, {
    headers: {
      Accept: "application/json, text/plain, */*",
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      Referer: "https://kinobox.tv/",
      Origin: "https://kinobox.tv",
    },
    signal: AbortSignal.timeout(KINOBOX_TIMEOUT_MS),
  })

  if (!response.ok) {
    throw new Error(`Kinobox API responded with ${response.status}`)
  }

  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
  const payload = (await response.json()) as KinoboxResponse
  const rawPlayers = Array.isArray(payload) ? payload : (payload.data ?? [])

  const players = rawPlayers.flatMap((player) => {
    if (player.success === false) return []
    const source = normalizeSource(player)
    if (!source || !player.iframeUrl) return []
    return [{ ...player, source, iframeUrl: player.iframeUrl }]
  })

  return sortPlayers(players).map((player, index) => ({
    id: index + 1,
    url: getIframeUrl(player.iframeUrl, player.source),
    name: player.source,
  }))
}

export async function fetchKinoboxPlayers(kinopoiskId: number): Promise<KinoboxPlayer[]> {
  const now = Date.now()
  const cached = playersCache.get(kinopoiskId)
  if (cached && cached.expiresAt > now) return cached.players

  if (now < unavailableUntil) return []

  try {
    const players = await loadKinoboxPlayers(kinopoiskId)
    playersCache.set(kinopoiskId, {
      players,
      expiresAt: now + (players.length > 0 ? PLAYERS_CACHE_TTL_MS : EMPTY_CACHE_TTL_MS),
    })
    if (playersCache.size > 500) playersCache.clear()
    return players
  } catch (error) {
    unavailableUntil = Date.now() + UNAVAILABLE_COOLDOWN_MS
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        "[kinobox] Не удалось получить плееры:",
        error instanceof Error ? error.message : error,
      )
    }
    return []
  }
}
