import type { Media } from "@entities/media"

const WATCH_ONLINE_LABEL: Record<Media["type"], string> = {
  movie: "фильм",
  "tv-series": "сериал",
  cartoon: "мультфильм",
  "animated-series": "мультсериал",
  anime: "аниме",
}

export function getWatchPlayerHeading(media: Pick<Media, "title" | "year" | "type">) {
  return `Смотреть ${WATCH_ONLINE_LABEL[media.type]} «${media.title}» (${media.year}) онлайн бесплатно в хорошем качестве`
}
