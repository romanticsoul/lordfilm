import { SITE_NAME, SITE_URL } from "@shared/config/site"
import { createPersonSlug } from "@shared/lib/slug"

import type { Media, MediaCreditPerson } from "../model/types"

import { TYPE_COLLECTION, TYPE_LABEL_PLURAL } from "../model/constants"

function absoluteUrl(url: string) {
  return url.startsWith("http") ? url : `${SITE_URL}${url}`
}

function toIsoDuration(minutes: number | undefined) {
  if (!minutes || minutes <= 0) return undefined
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `PT${hours > 0 ? `${hours}H` : ""}${mins > 0 ? `${mins}M` : ""}`
}

function personUrl(person: Pick<MediaCreditPerson, "id" | "name">) {
  return `${SITE_URL}/person/${createPersonSlug(person.id, person.name)}`
}

function toPersonRef(person: MediaCreditPerson) {
  const url = personUrl(person)
  return {
    "@type": "Person",
    "@id": `${url}#person`,
    name: person.name,
    url,
    ...(person.enName ? { alternateName: person.enName } : {}),
    ...(person.photo ? { image: absoluteUrl(person.photo) } : {}),
  }
}

function buildBreadcrumb(
  id: string,
  items: Array<{ name: string; url: string }>,
): Record<string, unknown> {
  return {
    "@type": "BreadcrumbList",
    "@id": id,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

export function createMediaJsonLd(media: Media) {
  const isSeries =
    media.isSeries || media.type === "tv-series" || media.type === "animated-series"
  const url = `${SITE_URL}/watch/${media.slug}`
  const collectionUrl = `${SITE_URL}/${TYPE_COLLECTION[media.type]}`
  const posterUrl = absoluteUrl(media.poster)
  const duration = toIsoDuration(media.durationMinutes)
  const countries = media.countries
    .filter(Boolean)
    .map((name) => ({ "@type": "Country", name }))
  const credits = media.credits ?? []
  const actors = credits
    .filter((person) => person.roles.some((role) => role.key === "actor"))
    .map(toPersonRef)
  const directors = credits
    .filter((person) => person.roles.some((role) => role.key === "director"))
    .map(toPersonRef)

  const entity: Record<string, unknown> = {
    "@type": isSeries ? "TVSeries" : "Movie",
    "@id": `${url}#movie`,
    name: media.title,
    ...(media.originalTitle ? { alternateName: media.originalTitle } : {}),
    description: media.description || media.shortDescription,
    image: posterUrl,
    datePublished: String(media.year),
    genre: media.genres,
    inLanguage: "ru",
    url,
    ...(duration ? { duration } : {}),
    ...(media.ageRating > 0 ? { contentRating: `${media.ageRating}+` } : {}),
    ...(isSeries && media.seasons ? { numberOfSeasons: media.seasons } : {}),
    ...(isSeries && media.episodes ? { numberOfEpisodes: media.episodes } : {}),
    ...(countries.length > 0 ? { countryOfOrigin: countries } : {}),
    ...(media.studio
      ? { productionCompany: { "@type": "Organization", name: media.studio } }
      : {}),
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: media.ratingAverage,
      bestRating: 10,
      worstRating: 1,
      ratingCount: media.votes + (media.votesImdb ?? 0) + (media.votesTmdb ?? 0),
    },
    breadcrumb: { "@id": `${url}#breadcrumb` },
  }
  if (actors.length > 0) entity.actor = actors
  if (directors.length > 0) entity.director = directors

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildBreadcrumb(`${url}#breadcrumb`, [
        { name: "Главная", url: `${SITE_URL}/` },
        { name: TYPE_LABEL_PLURAL[media.type], url: collectionUrl },
        { name: `${media.title} (${media.year})`, url },
      ]),
      entity,
    ],
  }
}

export function createCollectionJsonLd(options: {
  name: string
  description: string
  path: string
  items: Media[]
  breadcrumbs: Array<{ name: string; url: string }>
  positionOffset?: number
}) {
  const url = options.path.startsWith("http")
    ? options.path
    : `${SITE_URL}${options.path}`
  const listId = `${url}#items`

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildBreadcrumb(`${url}#breadcrumb`, options.breadcrumbs),
      {
        "@type": "CollectionPage",
        "@id": `${url}#page`,
        url,
        name: options.name,
        description: options.description,
        inLanguage: "ru",
        isPartOf: {
          "@type": "WebSite",
          "@id": `${SITE_URL}/#website`,
          name: SITE_NAME,
          url: `${SITE_URL}/`,
        },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        mainEntity: { "@id": listId },
      },
      {
        "@type": "ItemList",
        "@id": listId,
        name: options.name,
        numberOfItems: options.items.length,
        itemListElement: options.items.map((media, index) => ({
          "@type": "ListItem",
          position: (options.positionOffset ?? 0) + index + 1,
          url: `${SITE_URL}/watch/${media.slug}`,
          name: `${media.title} (${media.year})`,
        })),
      },
    ],
  }
}

export function createSearchJsonLd(options: {
  name: string
  description: string
  items: Media[]
}) {
  const url = `${SITE_URL}/search`
  const listId = `${url}#items`

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildBreadcrumb(`${url}#breadcrumb`, [
        { name: "Главная", url: `${SITE_URL}/` },
        { name: "Поиск", url },
      ]),
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${url}?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "SearchResultsPage",
        "@id": `${url}#page`,
        url,
        name: options.name,
        description: options.description,
        inLanguage: "ru",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        mainEntity: { "@id": listId },
      },
      {
        "@type": "ItemList",
        "@id": listId,
        name: options.name,
        numberOfItems: options.items.length,
        itemListElement: options.items.map((media, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: `${SITE_URL}/watch/${media.slug}`,
          name: `${media.title} (${media.year})`,
        })),
      },
    ],
  }
}

export function createMediaPeopleJsonLd(
  media: Media,
  options: { title: string; description: string },
) {
  const url = `${SITE_URL}/watch/${media.slug}/people`
  const watchUrl = `${SITE_URL}/watch/${media.slug}`
  const collectionUrl = `${SITE_URL}/${TYPE_COLLECTION[media.type]}`
  const credits = media.credits ?? []

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildBreadcrumb(`${url}#breadcrumb`, [
        { name: "Главная", url: `${SITE_URL}/` },
        { name: TYPE_LABEL_PLURAL[media.type], url: collectionUrl },
        { name: `${media.title} (${media.year})`, url: watchUrl },
        { name: "Актёры и создатели", url },
      ]),
      {
        "@type": "CollectionPage",
        "@id": `${url}#page`,
        url,
        name: options.title,
        description: options.description,
        inLanguage: "ru",
        isPartOf: {
          "@type": "WebSite",
          "@id": `${SITE_URL}/#website`,
          name: SITE_NAME,
          url: `${SITE_URL}/`,
        },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        about: { "@id": `${watchUrl}#movie` },
        mainEntity: { "@id": `${url}#people` },
      },
      {
        "@type": "ItemList",
        "@id": `${url}#people`,
        name: `Актёры и создатели: ${media.title}`,
        numberOfItems: credits.length,
        itemListOrder: "https://schema.org/ItemListOrderAscending",
        itemListElement: credits.map((person, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: personUrl(person),
          item: toPersonRef(person),
        })),
      },
    ],
  }
}
