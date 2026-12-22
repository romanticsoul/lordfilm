import type { VariantProps } from "class-variance-authority"

import { cn } from "@shared/lib/utils"
import { buttonVariants } from "@shared/ui/button"

type ButtonVariantProps = VariantProps<typeof buttonVariants> & {
  className?: string
}

export function buttonLinkClass({ variant, size, className }: ButtonVariantProps) {
  return cn(buttonVariants({ variant, size }), className)
}

type ButtonAnchorProps = React.ComponentProps<"a"> & VariantProps<typeof buttonVariants>

export function ButtonAnchor({
  className,
  variant,
  size,
  children,
  ...props
}: ButtonAnchorProps) {
  return (
    <a className={cn(buttonVariants({ variant, size }), className)} {...props}>
      {children}
    </a>
  )
}
