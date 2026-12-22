const PROFESSION_LABELS: Record<string, string> = {
  actor: "Актёр",
  director: "Режиссёр",
  writer: "Сценарист",
  producer: "Продюсер",
  composer: "Композитор",
  operator: "Оператор",
  editor: "Монтажёр",
  design: "Художник",
  voiceover: "Актёр дубляжа",
}

const PROFESSION_GROUP_TITLES: Record<string, string> = {
  actor: "Актёры",
  director: "Режиссёры",
  writer: "Сценаристы",
  producer: "Продюсеры",
  composer: "Композиторы",
  operator: "Операторы",
  editor: "Монтажёры",
  design: "Художники",
  voiceover: "Актёры дубляжа",
}

const PROFESSION_KEYS_BY_ID: Record<number, string> = {
  1: "actor",
  2: "director",
  3: "producer",
  4: "writer",
  5: "composer",
  6: "operator",
  7: "design",
  8: "editor",
  9: "voiceover",
}

const PROFESSION_ORDER = [
  "actor",
  "director",
  "writer",
  "producer",
  "composer",
  "operator",
  "editor",
  "design",
  "voiceover",
]

function capitalize(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return ""
  return `${trimmed[0]?.toLocaleUpperCase("ru") ?? ""}${trimmed.slice(1)}`
}

export function getProfessionKeyById(professionId: number | null | undefined) {
  if (professionId === null || professionId === undefined) return undefined
  return PROFESSION_KEYS_BY_ID[professionId]
}

export function getProfessionLabel(key: string, fallback?: string | null) {
  return PROFESSION_LABELS[key] ?? capitalize(fallback ?? "")
}

export function getProfessionGroupTitle(key: string, fallback?: string | null) {
  return PROFESSION_GROUP_TITLES[key] ?? capitalize(fallback ?? "")
}

export function getProfessionPriority(key: string) {
  const index = PROFESSION_ORDER.indexOf(key)
  return index === -1 ? PROFESSION_ORDER.length : index
}
