import { getImageSrcSet, type ImageVariant } from "@shared/lib/image-srcset"
import { cn } from "@shared/lib/utils"

type AppImageProps = Omit<React.ComponentProps<"img">, "alt"> & {
  alt: string
  priority?: boolean
  imageVariant?: ImageVariant
}

export function AppImage({
  alt,
  priority = false,
  imageVariant,
  loading,
  decoding = "async",
  className,
  src,
  srcSet,
  ...props
}: AppImageProps) {
  const resolvedSrcSet =
    srcSet ??
    (imageVariant && typeof src === "string"
      ? getImageSrcSet(src, imageVariant)
      : undefined)

  return (
    <img
      alt={alt}
      src={src}
      srcSet={resolvedSrcSet}
      loading={loading ?? (priority ? "eager" : "lazy")}
      fetchPriority={priority ? "high" : undefined}
      decoding={decoding}
      className={cn(className)}
      {...props}
    />
  )
}
