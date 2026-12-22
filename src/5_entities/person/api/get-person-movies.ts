import type { PersonFilmographyResponse } from "../model/types"

import { personMoviesServerFn } from "./server-fns"

export function getPersonMovies(
  id: number,
  page = 1,
  limit = 24,
): Promise<PersonFilmographyResponse | null> {
  return personMoviesServerFn({ data: { id, page, limit } })
}
