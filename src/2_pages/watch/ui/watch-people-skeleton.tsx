import { PAGE_TOP_OFFSET } from "@shared/config/layout"
import { cn } from "@shared/lib/utils"
import { Skeleton } from "@shared/ui/skeleton"

export function WatchPeoplePageSkeleton() {
  return (
    <div className="pb-10" aria-hidden>
      <section className="bg-black">
        <div className={cn("container flex flex-col gap-6 pb-10", PAGE_TOP_OFFSET)}>
          <Skeleton className="h-4 w-72 rounded-full bg-white/10" />
          <div className="grid gap-6 md:grid-cols-[150px_minmax(0,1fr)] md:items-center">
            <Skeleton className="mx-auto aspect-[2/3] w-32 rounded-2xl bg-white/10 sm:w-40 md:mx-0 md:w-full" />
            <div className="flex flex-col gap-4">
              <Skeleton className="h-6 w-40 rounded-full bg-white/10" />
              <Skeleton className="h-12 w-full max-w-2xl rounded-2xl bg-white/10" />
              <Skeleton className="h-4 w-full max-w-xl rounded-full bg-white/10" />
              <Skeleton className="h-10 w-44 rounded-full bg-white/10" />
            </div>
          </div>
        </div>
      </section>

      <div className="container flex flex-col gap-8 py-8">
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-8 w-28 rounded-full" />
          ))}
        </div>
        {Array.from({ length: 3 }, (section, sectionIndex) => (
          <div key={sectionIndex} className="flex flex-col gap-4">
            <Skeleton className="h-7 w-44 rounded-full" />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }, (card, cardIndex) => (
                <Skeleton key={cardIndex} className="h-20 rounded-3xl" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
