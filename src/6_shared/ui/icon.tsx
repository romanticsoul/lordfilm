import { cn } from "@shared/lib/utils"
import { type IconProps, icons } from "@tabler/icons-react"

type IconName = keyof typeof icons

export const Icon = ({ className, name, ...props }: IconProps & { name: IconName }) => {
  const TablerIcon = icons[name]
  return (
    <TablerIcon
      className={cn("size-4 text-inherit", className)}
      stroke={2.6}
      {...props}
    />
  )
}
