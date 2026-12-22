import { MediaGridSkeleton } from "@entities/media"
import { Skeleton } from "@shared/ui/skeleton"

export function SearchPageSkeleton() {
  return (
    <div className="pb-10" aria-hidden>
      <section className="border-b bg-card/30">
        <div className="container flex flex-col gap-5 pt-10 pb-8 sm:pt-14">
          <Skeleton className="h-6 w-36 rounded-full" />
          <Skeleton className="h-10 w-full max-w-lg rounded-2xl sm:h-12" />
          <Skeleton className="h-4 w-full max-w-2xl rounded-full" />
          <Skeleton className="h-14 w-full rounded-full" />
        </div>
      </section>

      <div className="container pt-6">
        <Skeleton className="h-16 w-full rounded-2xl" />
      </div>

      <MediaGridSkeleton count={10} showTitle className="container" />
    </div>
  )
}
