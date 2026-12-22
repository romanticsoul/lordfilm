import { cn } from "@shared/lib/utils"
import { Skeleton } from "@shared/ui/skeleton"

export function MediaCardSkeleton() {
  return (
    <div className="flex flex-col">
      <Skeleton className="aspect-[2/3] w-full rounded-2xl" />
      <Skeleton className="mt-3 h-4 w-4/5" />
      <Skeleton className="mt-2 h-3 w-1/2" />
    </div>
  )
}

type MediaGridSkeletonProps = {
  count?: number
  showTitle?: boolean
  className?: string
}

export function MediaGridSkeleton({
  count = 10,
  showTitle = false,
  className,
}: MediaGridSkeletonProps) {
  return (
    <section className={cn("container py-8", className)} aria-hidden>
      {showTitle ? (
        <div className="mb-6 flex items-center justify-between">
          <Skeleton className="h-8 w-48 rounded-full" />
          <Skeleton className="h-8 w-24 rounded-full" />
        </div>
      ) : null}
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {Array.from({ length: count }, (_, index) => (
          <MediaCardSkeleton key={index} />
        ))}
      </div>
    </section>
  )
}

export function MediaCarouselSkeleton() {
  return (
    <section className="container py-7" aria-hidden>
      <div className="mb-4 flex items-center justify-between">
        <Skeleton className="h-7 w-40 rounded-full" />
        <div className="flex gap-1.5">
          <Skeleton className="size-8 rounded-full" />
          <Skeleton className="size-8 rounded-full" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {Array.from({ length: 5 }, (_, index) => (
          <MediaCardSkeleton key={index} />
        ))}
      </div>
    </section>
  )
}
