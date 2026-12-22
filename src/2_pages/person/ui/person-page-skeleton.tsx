import { PAGE_TOP_OFFSET } from "@shared/config/layout"
import { cn } from "@shared/lib/utils"
import { Skeleton } from "@shared/ui/skeleton"

export function PersonPageSkeleton() {
  return (
    <div className="pb-10" aria-hidden>
      <section className="border-b bg-card/30">
        <div className={cn("container flex flex-col gap-6 pb-10", PAGE_TOP_OFFSET)}>
          <Skeleton className="h-4 w-48 rounded-full" />
          <div className="grid gap-6 md:grid-cols-[230px_minmax(0,1fr)] md:gap-10">
            <Skeleton className="mx-auto size-44 rounded-3xl md:mx-0 md:size-56" />
            <div className="flex flex-col gap-4">
              <Skeleton className="h-6 w-36 rounded-full" />
              <Skeleton className="h-12 w-full max-w-md rounded-2xl" />
              <Skeleton className="h-4 w-52 rounded-full" />
              <Skeleton className="h-4 w-full max-w-2xl rounded-full" />
              <Skeleton className="h-4 w-3/4 max-w-xl rounded-full" />
            </div>
          </div>
        </div>
      </section>

      <section className="container flex flex-col gap-6 py-8">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-8 w-52 rounded-full" />
          <Skeleton className="h-4 w-72 rounded-full" />
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 10 }, (_, index) => (
            <div key={index} className="flex flex-col gap-3">
              <Skeleton className="aspect-[2/3] w-full rounded-2xl" />
              <Skeleton className="h-4 w-4/5 rounded-full" />
              <Skeleton className="h-3 w-1/2 rounded-full" />
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
