import { cn } from "@shared/lib/utils"
import { AppImage } from "@shared/ui/image"
import { Skeleton } from "@shared/ui/skeleton"

type MediaPosterProps = {
  src: string
  alt: string
  className?: string
  imageClassName?: string
  priority?: boolean
  sizes?: string
}

export function MediaPoster({
  src,
  alt,
  className,
  imageClassName,
  priority,
  sizes = "(min-width: 1024px) 280px, (min-width: 768px) 30vw, 45vw",
}: MediaPosterProps) {
  return (
    <div
      className={cn(
        "relative aspect-[2/3] w-full overflow-hidden rounded-2xl bg-muted ring-1 ring-foreground/10",
        className,
      )}
    >
      <AppImage
        src={src}
        alt={alt}
        imageVariant="poster"
        width={600}
        height={900}
        priority={priority}
        sizes={sizes}
        className={cn("absolute inset-0 size-full object-cover", imageClassName)}
      />
    </div>
  )
}

export function MediaPosterSkeleton({ className }: { className?: string }) {
  return <Skeleton className={cn("aspect-[2/3] w-full rounded-2xl", className)} />
}
