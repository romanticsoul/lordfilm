export { getPersonById } from "./api/get-person"
export { getPersonMovies } from "./api/get-person-movies"
export { buildPersonMetaDescription, buildPersonSummary } from "./lib/person-copy"
export { createPersonJsonLd } from "./lib/person-json-ld"
export type {
  Person,
  PersonFilmographyItem,
  PersonFilmographyResponse,
  PersonFilmographyRole,
  PersonMediaType,
  PersonProfession,
} from "./model/types"
export { PersonAvatar } from "./ui/person-avatar"
export { PersonFilmographyCard } from "./ui/person-filmography-card"
