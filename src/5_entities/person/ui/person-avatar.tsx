import { getImageSrcSet } from "@shared/lib/image-srcset"
import { cn } from "@shared/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@shared/ui/avatar"

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase("ru") ?? "")
    .join("")
}

type PersonAvatarProps = {
  name: string
  photo?: string
  className?: string
  fallbackClassName?: string
  sizes?: string
}

export function PersonAvatar({
  name,
  photo,
  className,
  fallbackClassName,
  sizes = "48px",
}: PersonAvatarProps) {
  return (
    <Avatar className={cn("size-12 rounded-xl", className)}>
      {photo ? (
        <AvatarImage
          src={photo}
          srcSet={getImageSrcSet(photo, "photo")}
          sizes={sizes}
          alt={`Фото: ${name}`}
          decoding="async"
          loading="lazy"
        />
      ) : null}
      <AvatarFallback
        className={cn(
          "bg-secondary text-sm font-semibold text-secondary-foreground",
          fallbackClassName,
        )}
      >
        {getInitials(name) || "?"}
      </AvatarFallback>
    </Avatar>
  )
}
