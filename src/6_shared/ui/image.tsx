import { cn } from "@shared/lib/utils"

type AppImageProps = Omit<React.ComponentProps<"img">, "alt"> & {
  alt: string
  priority?: boolean
}

export function AppImage({
  alt,
  priority = false,
  loading,
  decoding = "async",
  className,
  ...props
}: AppImageProps) {
  return (
    <img
      alt={alt}
      loading={loading ?? (priority ? "eager" : "lazy")}
      fetchPriority={priority ? "high" : undefined}
      decoding={decoding}
      className={cn(className)}
      {...props}
    />
  )
}
