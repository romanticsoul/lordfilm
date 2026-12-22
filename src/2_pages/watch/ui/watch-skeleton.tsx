import { MediaGridSkeleton } from "@entities/media"
import { PAGE_TOP_OFFSET } from "@shared/config/layout"
import { cn } from "@shared/lib/utils"
import { Skeleton } from "@shared/ui/skeleton"

export function WatchPageSkeleton() {
  return (
    <div className="pb-10" aria-hidden>
      <section className="bg-black">
        <div className={cn("container flex flex-col gap-6 pb-10", PAGE_TOP_OFFSET)}>
          <Skeleton className="h-4 w-56 rounded-full bg-white/10" />
          <div className="grid gap-6 md:grid-cols-[220px_minmax(0,1fr)] md:items-end lg:grid-cols-[250px_minmax(0,1fr)]">
            <Skeleton className="mx-auto aspect-[2/3] w-44 rounded-2xl bg-white/10 md:mx-0 md:w-full" />
            <div className="flex flex-col gap-4">
              <Skeleton className="h-6 w-44 rounded-full bg-white/10" />
              <Skeleton className="h-10 w-full max-w-xl rounded-2xl bg-white/10" />
              <Skeleton className="h-4 w-72 rounded-full bg-white/10" />
              <Skeleton className="h-4 w-full max-w-2xl rounded-full bg-white/10" />
              <Skeleton className="h-10 w-40 rounded-full bg-white/10" />
            </div>
          </div>
        </div>
      </section>

      <div className="container grid gap-8 py-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <Skeleton className="h-8 w-44 rounded-full" />
            <Skeleton className="h-4 w-full max-w-3xl rounded-full" />
            <Skeleton className="h-4 w-full max-w-2xl rounded-full" />
            <Skeleton className="h-4 w-2/3 max-w-xl rounded-full" />
          </div>
          <div className="flex flex-col gap-4">
            <Skeleton className="h-8 w-32 rounded-full" />
            <div className="grid gap-3 sm:grid-cols-2">
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-15 rounded-2xl" />
              ))}
            </div>
          </div>
        </div>
        <Skeleton className="h-80 rounded-2xl" />
      </div>

      <div className="container py-6">
        <Skeleton className="mb-4 h-8 w-52 rounded-full" />
        <Skeleton className="aspect-video w-full rounded-2xl" />
      </div>

      <MediaGridSkeleton count={5} showTitle className="container" />
    </div>
  )
}
