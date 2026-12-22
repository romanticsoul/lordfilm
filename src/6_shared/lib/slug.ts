const TRANSLITERATION: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  д: "d",
  е: "e",
  ё: "e",
  ж: "zh",
  з: "z",
  и: "i",
  й: "y",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ф: "f",
  х: "h",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "sch",
  ъ: "",
  ы: "y",
  ь: "",
  э: "e",
  ю: "yu",
  я: "ya",
}

export function slugifyTitle(value: string) {
  const transliterated = Array.from(value.toLowerCase())
    .map((char) => TRANSLITERATION[char] ?? char)
    .join("")

  return transliterated.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
}

export function createPersonSlug(id: number, name: string) {
  const slug = slugifyTitle(name)
  return slug ? `${id}-${slug}` : String(id)
}

export function parsePersonId(slug: string) {
  const match = /^(\d+)(?:-|$)/.exec(slug)
  if (!match) return null
  const id = Number(match[1])
  return Number.isSafeInteger(id) && id > 0 ? id : null
}
