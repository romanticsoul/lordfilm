import { pluralize } from "@shared/lib/pluralize"

export function formatDuration(minutes: number | undefined) {
  if (!minutes) return undefined

  const hours = Math.floor(minutes / 60)
  const restMinutes = minutes % 60

  if (hours === 0) return `${restMinutes} мин`
  if (restMinutes === 0) return `${hours} ч`
  return `${hours} ч ${restMinutes} мин`
}

export function formatSeasons(seasons: number | undefined) {
  if (!seasons) return undefined
  return `${seasons} ${pluralize(seasons, ["сезон", "сезона", "сезонов"])}`
}

export function formatEpisodes(episodes: number | undefined) {
  if (!episodes) return undefined
  return `${episodes} ${pluralize(episodes, ["серия", "серии", "серий"])}`
}

export function formatVotes(votes: number) {
  if (votes >= 1_000_000) {
    return `${(votes / 1_000_000).toFixed(1).replace(".", ",")} млн`
  }
  if (votes >= 1_000) {
    return `${Math.round(votes / 1_000)} тыс.`
  }
  return String(votes)
}
