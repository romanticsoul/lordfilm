import { facetIndexabilityServerFn } from "./server-fns"

export function checkFacetIndexability(
  collectionSlug: string,
  slugs: string[],
): Promise<boolean[]> {
  return facetIndexabilityServerFn({ data: { collectionSlug, slugs } })
}
