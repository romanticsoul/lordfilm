import { cn } from "@shared/lib/utils"

type SectionHeadingProps = {
  title: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactNode
  id?: string
  className?: string
}

export function SectionHeading({
  title,
  description,
  action,
  id,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn("mb-5 flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="flex min-w-0 flex-col gap-1.5">
        <h2
          id={id}
          className="font-display text-xl leading-tight font-bold tracking-tight sm:text-2xl"
        >
          {title}
        </h2>
        {description ? (
          <p className="max-w-2xl text-sm text-pretty text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
    </div>
  )
}
