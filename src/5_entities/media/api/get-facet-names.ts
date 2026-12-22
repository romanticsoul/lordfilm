import type { CatalogFacetNames } from "../model/facets"

import { catalogFacetNamesServerFn } from "./server-fns"

export function getCatalogFacetNames(): Promise<CatalogFacetNames> {
  return catalogFacetNamesServerFn({ data: {} })
}
