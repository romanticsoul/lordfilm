import { cn } from "@shared/lib/utils"
import NextLink from "next/link"

type LinkProps = React.ComponentProps<typeof NextLink>

export function Link({ className, ...props }: LinkProps) {
  return <NextLink className={cn("", className)} {...props} />
}
