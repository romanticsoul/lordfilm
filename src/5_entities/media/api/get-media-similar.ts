import type { Media } from "../model/types"

import { similarMoviesServerFn } from "./server-fns"

export type SimilarMediaSource = Pick<Media, "id">

export function getMediaSimilar(source: SimilarMediaSource, limit = 5): Promise<Media[]> {
  return similarMoviesServerFn({
    data: {
      id: source.id,
      limit,
    },
  })
}
