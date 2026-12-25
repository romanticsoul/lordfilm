/**
 * API
 */
export { getFeaturedMedia } from "./api/get-featured-media"
export { getMedia } from "./api/get-media"
export { getMediaBySlug } from "./api/get-media-by-slug"
export { getCatalogFacetNames } from "./api/get-facet-names"
export { checkFacetIndexability } from "./api/get-facet-indexability"
export { getMediaPlayers } from "./api/get-media-players"
export { getMediaSimilar } from "./api/get-media-similar"
export { getTopRatedMedia } from "./api/get-top-rated-media"
export { searchMediaSuggestions } from "./api/server-fns"

/**
 * MODEL
 */
export {
  COLLECTIONS,
  getCollectionBySlug,
  getCollectionsByType,
  type MediaCollection,
} from "./model/collections"
export {
  MEDIA_PAGE_SIZE,
  QUALITY_FILTERS,
  SORT_OPTIONS,
  STATUS_LABEL,
  STUDIOS,
  TYPE_COLLECTION,
  TYPE_LABEL,
  TYPE_LABEL_PLURAL,
  YEAR_OPTIONS,
} from "./model/constants"
export {
  buildCollectionFilterSegments,
  buildCollectionMediaParams,
  buildSearchMediaParams,
  createMediaQueryParams,
  facetQueryToSearch,
  facetSearchToQuery,
  GENRE_OPTIONS,
  getGenreNameBySlug,
  mediaSearchToQuery,
  queryToMediaSearch,
  resolveRegionCountryFilters,
  validateFacetSearch,
  validateMediaSearch,
  type FacetQueryParams,
  type FacetSearch,
  type MediaQueryParams,
  type MediaSearch,
} from "./model/query-params"
export {
  buildCollectionBreadcrumbs,
  buildFacetMediaParams,
  buildFacetSeo,
  buildRelatedFacets,
  createCountryFacetSlug,
  createGenreFacetSlug,
  FACET_MIN_INDEX_TITLES,
  isServiceFacetGenre,
  resolveCollectionFacetPath,
  type CatalogFacetNames,
  type CollectionBreadcrumb,
  type DynamicFacetFilters,
  type FacetSeo,
  type RelatedFacetLink,
  type ResolvedCollectionFacet,
  type ResolvedFiltersFacet,
  type ResolvedYearFilter,
} from "./model/facets"
export type {
  GetMediaParams,
  Media,
  MediaCreditPerson,
  MediaPlayer,
  MediaPlayerContext,
  MediaPlayerEmbed,
  MediaProfession,
  MediaResponse,
  MediaSort,
  MediaStatus,
  MediaSuggestion,
  MediaType,
} from "./model/types"

/**
 * LIB
 */
export {
  formatDuration,
  formatEpisodes,
  formatSeasons,
  formatVotes,
} from "./lib/format-media"
export {
  createCollectionJsonLd,
  createMediaJsonLd,
  createMediaPeopleJsonLd,
  createSearchJsonLd,
} from "./lib/media-json-ld"
export { createGenreSlug, createMediaSlug, parseMediaId } from "./lib/slug"
export { VIBIX_PLAYER_THEME } from "./lib/vibix-theme"
export {
  getRegionBySlug,
  isMediaRegionSlug,
  type MediaRegion,
  type MediaRegionSlug,
  REGION_OPTIONS,
} from "./model/regions"

/**
 * UI
 */
export { MediaAgeBadge } from "./ui/media-age-badge"
export {
  MediaCard,
  type MediaCardItem,
  type MediaCardProps,
  type MediaCardRole,
} from "./ui/media-card"
export { MediaCarousel } from "./ui/media-carousel"
export { MediaGrid } from "./ui/media-grid"
export { MediaPoster, MediaPosterSkeleton } from "./ui/media-poster"
export { getRatingStarClass, MediaRatingBadge } from "./ui/media-rating-badge"
export {
  MediaCardSkeleton,
  MediaCarouselSkeleton,
  MediaGridSkeleton,
} from "./ui/media-skeletons"
