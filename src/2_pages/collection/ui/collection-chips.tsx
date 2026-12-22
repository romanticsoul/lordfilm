import { Link } from "@tanstack/react-router"

import { getCollectionsByType, type MediaCollection } from "@entities/media"
import { buttonLinkClass } from "@shared/ui/button-link"

type CollectionChipsProps = {
  collection: MediaCollection
  activeSlug?: string | null
}

export function CollectionChips({ collection, activeSlug }: CollectionChipsProps) {
  const chips = getCollectionsByType(collection.type)
  const currentSlug = activeSlug === undefined ? collection.slug : activeSlug

  if (chips.length <= 1) return null

  return (
    <nav
      className="-mx-4 no-scrollbar flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
      aria-label="Подборки"
    >
      {chips.map((item) => {
        const isActive = item.slug === currentSlug

        return (
          <Link
            key={item.slug}
            to="/$collection"
            params={{ collection: item.slug }}
            aria-current={isActive ? "page" : undefined}
            className={buttonLinkClass({
              size: "sm",
              variant: isActive ? "default" : "outline",
              className: "shrink-0",
            })}
          >
            {item.chipTitle}
          </Link>
        )
      })}
    </nav>
  )
}
