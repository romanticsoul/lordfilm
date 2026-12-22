import { MediaGridSkeleton } from "@entities/media"
import { PAGE_TOP_OFFSET } from "@shared/config/layout"
import { cn } from "@shared/lib/utils"
import { Skeleton } from "@shared/ui/skeleton"

export function CollectionPageSkeleton() {
  return (
    <div className="pb-10" aria-hidden>
      <section className="border-b bg-card/30">
        <div className={cn("container flex flex-col gap-4 pb-8", PAGE_TOP_OFFSET)}>
          <Skeleton className="h-4 w-44 rounded-full" />
          <Skeleton className="h-10 w-full max-w-xl rounded-2xl sm:h-12" />
          <Skeleton className="h-4 w-full max-w-2xl rounded-full" />
          <Skeleton className="h-4 w-3/4 max-w-xl rounded-full" />
        </div>
      </section>

      <div className="container flex flex-col gap-5 pt-6">
        <div className="flex gap-2">
          <Skeleton className="h-8 w-24 rounded-full" />
          <Skeleton className="h-8 w-28 rounded-full" />
          <Skeleton className="h-8 w-24 rounded-full" />
        </div>
        <Skeleton className="h-16 w-full rounded-2xl" />
      </div>

      <MediaGridSkeleton count={10} showTitle className="container" />
    </div>
  )
}
