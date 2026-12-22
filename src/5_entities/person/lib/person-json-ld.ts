import { SITE_NAME, SITE_URL } from "@shared/config/site"

import type { Person } from "../model/types"

import { buildPersonMetaDescription } from "./person-copy"

function absoluteImage(url: string) {
  return url.startsWith("http") ? url : `${SITE_URL}${url}`
}

export function createPersonJsonLd(person: Person) {
  const url = `${SITE_URL}/person/${person.slug}`
  const description = buildPersonMetaDescription(person)
  const jobTitle = person.professions.map((profession) => profession.label)
  const personNode: Record<string, unknown> = {
    "@type": "Person",
    "@id": `${url}#person`,
    name: person.name,
    url,
    description,
    ...(person.enName ? { alternateName: person.enName } : {}),
    ...(person.photo ? { image: absoluteImage(person.photo) } : {}),
    ...(jobTitle.length > 0 ? { jobTitle } : {}),
    ...(person.birthday ? { birthDate: person.birthday } : {}),
    ...(person.birthPlace
      ? { birthPlace: { "@type": "Place", name: person.birthPlace } }
      : {}),
    ...(person.death ? { deathDate: person.death } : {}),
    ...(person.deathPlace
      ? { deathPlace: { "@type": "Place", name: person.deathPlace } }
      : {}),
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Главная",
            item: `${SITE_URL}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: person.name,
            item: url,
          },
        ],
      },
      {
        "@type": "ProfilePage",
        "@id": `${url}#page`,
        url,
        name: `${person.name} — фильмография и фото`,
        description,
        inLanguage: "ru",
        isPartOf: {
          "@type": "WebSite",
          "@id": `${SITE_URL}/#website`,
          name: SITE_NAME,
          url: `${SITE_URL}/`,
        },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        mainEntity: { "@id": `${url}#person` },
      },
      personNode,
    ],
  }
}
