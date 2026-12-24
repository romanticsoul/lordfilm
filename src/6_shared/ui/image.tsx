import { useEffect, useRef, useState } from "react"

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
  onLoad,
  onError,
  ...props
}: AppImageProps) {
  const imageRef = useRef<HTMLImageElement>(null)
  const resolvedSrcSet =
    srcSet ??
    (imageVariant && typeof src === "string"
      ? getImageSrcSet(src, imageVariant)
      : undefined)
  const imageKey = `${src ?? ""}|${resolvedSrcSet ?? ""}`
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const [failedKey, setFailedKey] = useState<string | null>(null)
  const isLoaded = loadedKey === imageKey
  const hasError = failedKey === imageKey

  useEffect(() => {
    const image = imageRef.current
    if (!image || !image.complete) return
    if (image.naturalWidth > 0) setLoadedKey(imageKey)
    else if (image.getAttribute("src")) setFailedKey(imageKey)
  }, [imageKey])

  return (
    <span
      data-slot="app-image"
      data-image-state={isLoaded ? "loaded" : hasError ? "error" : "loading"}
      className={cn(
        "relative inline-block overflow-hidden bg-muted align-middle",
        className,
      )}
    >
      {!isLoaded && !hasError ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 block animate-pulse rounded-[inherit] bg-foreground/10"
        />
      ) : null}
      <img
        ref={imageRef}
        alt={alt}
        src={src}
        srcSet={resolvedSrcSet}
        loading={loading ?? (priority ? "eager" : "lazy")}
        fetchPriority={priority ? "high" : "low"}
        decoding={decoding}
        onLoad={(event) => {
          setLoadedKey(imageKey)
          setFailedKey(null)
          onLoad?.(event)
        }}
        onError={(event) => {
          setFailedKey(imageKey)
          setLoadedKey(null)
          onError?.(event)
        }}
        className={cn(
          "relative z-10 block size-full rounded-[inherit] object-cover transition-opacity duration-200 ease-out",
          isLoaded ? "opacity-100" : "opacity-0",
        )}
        {...props}
      />
    </span>
  )
}
