import type { Media, MediaPlayer } from "../model/types"

import { mediaPlayersServerFn } from "./players-server-fns"

type MediaPlayerSource = Pick<Media, "id" | "title" | "year" | "type" | "isSeries">

export function getMediaPlayers(media: MediaPlayerSource): Promise<MediaPlayer[]> {
  return mediaPlayersServerFn({
    data: {
      kinopoiskId: media.id,
      title: media.title,
      year: media.year,
      type: media.type,
      isSeries: media.isSeries,
    },
  })
}
