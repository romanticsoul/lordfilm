import { createServerFn } from "@tanstack/react-start"

import type {
  PoiskkinoListResponse,
  PoiskkinoPersonDetail,
  PoiskkinoPersonMovie,
} from "@shared/api/poiskkino"

import { PoiskkinoApiError, requestPoiskkino } from "@shared/api/poiskkino/client.server"

import type { Person, PersonFilmographyResponse } from "../model/types"

import { mapPersonDetail, mapPersonFilmographyResponse } from "./map-poiskkino"

const DEFAULT_FILMOGRAPHY_LIMIT = 24

function clampInteger(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, Math.trunc(value)))
}

export const personDetailServerFn = createServerFn({ method: "GET" })
  .validator((data: { id: number }) => ({
    id: clampInteger(data.id, 1, Number.MAX_SAFE_INTEGER),
  }))
  .handler(async ({ data }): Promise<Person | null> => {
    try {
      const detail = await requestPoiskkino<PoiskkinoPersonDetail>(
        `/v1/persons/${data.id}`,
      )
      return mapPersonDetail(detail)
    } catch (error) {
      if (error instanceof PoiskkinoApiError && error.status === 404) return null
      throw error
    }
  })

export const personMoviesServerFn = createServerFn({ method: "GET" })
  .validator((data: { id: number; page?: number; limit?: number }) => ({
    id: clampInteger(data.id, 1, Number.MAX_SAFE_INTEGER),
    page: clampInteger(data.page ?? 1, 1, 10_000),
    limit: clampInteger(data.limit ?? DEFAULT_FILMOGRAPHY_LIMIT, 1, 50),
  }))
  .handler(async ({ data }): Promise<PersonFilmographyResponse | null> => {
    try {
      const response = await requestPoiskkino<
        PoiskkinoListResponse<PoiskkinoPersonMovie>
      >(`/v1/persons/${data.id}/movies`, {
        page: data.page,
        limit: data.limit,
        sort: "-year",
        include: "genres",
      })
      return mapPersonFilmographyResponse(response)
    } catch (error) {
      if (error instanceof PoiskkinoApiError && error.status === 404) return null
      throw error
    }
  })
