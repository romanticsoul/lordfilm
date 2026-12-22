import type { Media } from "../model/types"

import { movieBySlugServerFn } from "./server-fns"

export function getMediaBySlug(slug: string): Promise<Media | null> {
  return movieBySlugServerFn({ data: { slug } })
}
