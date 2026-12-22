import type { Media } from "../model/types"

import { similarMoviesServerFn } from "./server-fns"

export type SimilarMediaSource = Pick<
  Media,
  "id" | "type" | "year" | "genres" | "countries"
>

export function getMediaSimilar(source: SimilarMediaSource, limit = 5): Promise<Media[]> {
  return similarMoviesServerFn({
    data: {
      id: source.id,
      type: source.type,
      year: source.year,
      genres: source.genres.slice(0, 2),
      countries: source.countries,
      limit,
    },
  })
}
