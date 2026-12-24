import { useEffect, useRef, useState } from "react"

import { getImageSrcSet, type ImageVariant } from "@shared/lib/image-srcset"
import { cn } from "@shared/lib/utils"

type AppImageProps = Omit<React.ComponentProps<"img">, "alt"> & {
  alt: string
  priority?: boolean
  imageVariant?: ImageVariant
  /**
   * Загружать изображение только когда оно приближается к видимой области.
   * По умолчанию включено для всех не-priority изображений: это отсекает
   * преждевременную загрузку соседних слайдов каруселей и нижних рядов.
   */
  deferOffscreen?: boolean
}

const OFFSCREEN_ROOT_MARGIN = "200px 0px"

export function AppImage({
  alt,
  priority = false,
  imageVariant,
  deferOffscreen = !priority,
  loading,
  decoding = "async",
  className,
  src,
  srcSet,
  onLoad,
  onError,
  ...props
}: AppImageProps) {
  const containerRef = useRef<HTMLSpanElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const resolvedSrcSet =
    srcSet ??
    (imageVariant && typeof src === "string"
      ? getImageSrcSet(src, imageVariant)
      : undefined)
  const imageKey = `${src ?? ""}|${resolvedSrcSet ?? ""}`
  const [revealed, setRevealed] = useState(!deferOffscreen)
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const [failedKey, setFailedKey] = useState<string | null>(null)
  const shouldLoad = !deferOffscreen || revealed
  const isLoaded = loadedKey === imageKey
  const hasError = failedKey === imageKey

  useEffect(() => {
    if (shouldLoad) return undefined
    const container = containerRef.current
    if (!container) return undefined
    if (typeof IntersectionObserver === "undefined") {
      const timeout = window.setTimeout(() => setRevealed(true), 0)
      return () => window.clearTimeout(timeout)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true)
          observer.disconnect()
        }
      },
      { rootMargin: OFFSCREEN_ROOT_MARGIN },
    )
    observer.observe(container)
    return () => observer.disconnect()
  }, [shouldLoad])

  useEffect(() => {
    const image = imageRef.current
    if (!image || !shouldLoad || !image.complete) return
    if (image.naturalWidth > 0) setLoadedKey(imageKey)
    else if (image.getAttribute("src")) setFailedKey(imageKey)
  }, [imageKey, shouldLoad])

  return (
    <span
      ref={containerRef}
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
        src={shouldLoad ? src : undefined}
        srcSet={shouldLoad ? resolvedSrcSet : undefined}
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
