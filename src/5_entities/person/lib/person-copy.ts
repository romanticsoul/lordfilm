import { pluralize } from "@shared/lib/pluralize"

import type { Person } from "../model/types"

function getWorksLabel(count: number) {
  return `${count} ${pluralize(count, ["работа", "работы", "работ"])}`
}

function getLowerRoles(person: Person) {
  return person.professions
    .map((profession) => profession.label.trim().toLocaleLowerCase("ru"))
    .filter(Boolean)
}

export function buildPersonSummary(person: Person) {
  const roles = getLowerRoles(person)
  const works = getWorksLabel(person.moviesCount)
  const intro =
    roles.length > 0 ? `${person.name} — ${roles.join(", ")}.` : `${person.name}.`
  return `${intro} В нашем каталоге доступно ${works} с участием персоны.`
}

export function buildPersonMetaDescription(person: Person) {
  const roles = getLowerRoles(person)
  const works = getWorksLabel(person.moviesCount)
  const rolePart = roles.length > 0 ? ` (${roles.join(", ")})` : ""
  return `${person.name}${rolePart} — фото, профессия и фильмография: ${works} на LORDFILM.`
}
