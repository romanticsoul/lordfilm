import type { GetMediaParams, MediaResponse } from "../model/types"

import { normalizeGetMediaParams } from "./map-poiskkino"
import { listMediaServerFn } from "./server-fns"

export function getMedia(params: GetMediaParams = {}): Promise<MediaResponse> {
  return listMediaServerFn({ data: normalizeGetMediaParams(params) })
}
