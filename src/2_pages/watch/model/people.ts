import type { Media, MediaCreditPerson } from "@entities/media"

import { pluralize } from "@shared/lib/pluralize"
import { getProfessionGroupTitle, getProfessionPriority } from "@shared/lib/professions"

const WORK_PHRASE: Record<Media["type"], string> = {
  movie: "в фильме",
  "tv-series": "в сериале",
  cartoon: "в мультфильме",
  "animated-series": "в мультсериале",
  anime: "в аниме",
}

const WATCH_LABEL: Record<Media["type"], string> = {
  movie: "Смотреть фильм",
  "tv-series": "Смотреть сериал",
  cartoon: "Смотреть мультфильм",
  "animated-series": "Смотреть мультсериал",
  anime: "Смотреть аниме",
}

export type CreditGroup = {
  key: string
  title: string
  people: MediaCreditPerson[]
}

export function getMediaWorkPhrase(media: Pick<Media, "type">) {
  return WORK_PHRASE[media.type]
}

export function getMediaWatchLabel(media: Pick<Media, "type">) {
  return WATCH_LABEL[media.type]
}

export function getWatchPeopleHeading(media: Pick<Media, "title" | "year" | "type">) {
  return `Кто играл ${WORK_PHRASE[media.type]} «${media.title}» (${media.year})`
}

export function getWatchPeopleDescription(
  media: Pick<Media, "title" | "year" | "type">,
  creditsCount: number,
) {
  const participants = `${creditsCount} ${pluralize(creditsCount, ["участник", "участника", "участников"])}`
  return `Кто играл ${WORK_PHRASE[media.type]} «${media.title}» (${media.year}): полный список актёров, режиссёров и создателей — ${participants} с фото и ссылками на фильмографию.`
}

export function groupMediaCredits(media: Pick<Media, "credits">): CreditGroup[] {
  const credits = media.credits ?? []
  const groups = new Map<string, CreditGroup>()

  for (const person of credits) {
    for (const role of person.roles) {
      const key = role.key || role.raw || "other"
      let group = groups.get(key)
      if (!group) {
        group = {
          key,
          title: getProfessionGroupTitle(key, role.raw) || "Съёмочная группа",
          people: [],
        }
        groups.set(key, group)
      }
      if (!group.people.some((item) => item.id === person.id)) {
        group.people.push(person)
      }
    }
  }

  return [...groups.values()].toSorted(
    (a, b) => getProfessionPriority(a.key) - getProfessionPriority(b.key),
  )
}
