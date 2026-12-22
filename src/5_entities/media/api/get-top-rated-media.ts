import type { Media } from "../model/types"

import { topRatedMoviesServerFn } from "./server-fns"

export function getTopRatedMedia(limit = 10): Promise<Media[]> {
  return topRatedMoviesServerFn({ data: { limit } })
}
