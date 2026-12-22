import type { Media } from "../model/types"

import { featuredMoviesServerFn } from "./server-fns"

export function getFeaturedMedia(limit = 5): Promise<Media[]> {
  return featuredMoviesServerFn({ data: { limit } })
}
