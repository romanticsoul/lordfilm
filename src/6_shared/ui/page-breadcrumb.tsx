import { Fragment, type ReactElement } from "react"

import { cn } from "@shared/lib/utils"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./breadcrumb"

export type PageBreadcrumbItem = {
  key?: string
  label: string
  /** Готовый элемент `<Link ... />`; последний пункт всегда выводится как текущая страница. */
  link?: ReactElement
  className?: string
}

type PageBreadcrumbProps = {
  items: readonly PageBreadcrumbItem[]
  tone?: "default" | "inverse"
  className?: string
}

export function PageBreadcrumb({
  items,
  tone = "default",
  className,
}: PageBreadcrumbProps) {
  if (items.length === 0) return null

  const isInverse = tone === "inverse"

  return (
    <Breadcrumb className={className}>
      <BreadcrumbList className={cn(isInverse && "text-white/65")}>
        {items.map((item, index) => {
          const isLast = index === items.length - 1

          return (
            <Fragment key={item.key ?? item.label}>
              {index > 0 ? <BreadcrumbSeparator /> : null}
              <BreadcrumbItem>
                {isLast || !item.link ? (
                  <BreadcrumbPage
                    className={cn(
                      isInverse && "text-white",
                      isLast ? item.className : undefined,
                    )}
                  >
                    {item.label}
                  </BreadcrumbPage>
                ) : (
                  <BreadcrumbLink
                    render={item.link}
                    className={cn(
                      isInverse && "text-white/65 hover:text-white",
                      item.className,
                    )}
                  >
                    {item.label}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
