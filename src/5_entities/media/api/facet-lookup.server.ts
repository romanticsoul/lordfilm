import { requestPoiskkino } from "@shared/api/poiskkino/client.server"

import type { CatalogFacetNames } from "../model/facets"

type FacetsResponse = {
  genres: Array<{ name: string }>
  countries: Array<{ name: string }>
  years: { min: number; max: number }
}

let facetNamesPromise: Promise<CatalogFacetNames> | null = null

async function loadFacetNames(): Promise<CatalogFacetNames> {
  const facets = await requestPoiskkino<FacetsResponse>("/v1/facets")

  return {
    genres: facets.genres.map((genre) => genre.name),
    countries: facets.countries.map((country) => country.name),
    yearMin: facets.years.min,
    yearMax: facets.years.max,
  }
}

export function loadCatalogFacetNames(): Promise<CatalogFacetNames> {
  facetNamesPromise ??= loadFacetNames().catch((error: unknown) => {
    facetNamesPromise = null
    throw error
  })
  return facetNamesPromise
}
