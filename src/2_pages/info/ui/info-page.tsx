import type { ReactNode } from "react"

import { Link } from "@tanstack/react-router"

import { PageBreadcrumb } from "@shared/ui/page-breadcrumb"

export type InfoSection = {
  heading: string
  paragraphs?: string[]
  bullets?: string[]
  content?: ReactNode
}

type InfoPageProps = {
  title: string
  lead: string
  sections: InfoSection[]
  updated?: string
}

export function InfoPage({ title, lead, sections, updated }: InfoPageProps) {
  return (
    <div className="container py-8 sm:py-10">
      <div className="mx-auto flex max-w-3xl flex-col gap-5">
        <PageBreadcrumb
          items={[
            {
              label: "Главная",
              link: <Link to="/" />,
            },
            { label: title, className: "line-clamp-1 max-w-[70vw] sm:max-w-lg" },
          ]}
        />

        <article className="rounded-3xl border bg-card/50 p-6 sm:p-8">
          <header>
            <h1 className="font-display text-3xl leading-[1.05] font-black tracking-tight text-balance sm:text-4xl">
              {title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-pretty text-muted-foreground">
              {lead}
            </p>
            {updated ? (
              <p className="mt-3 text-xs text-muted-foreground">Обновлено: {updated}</p>
            ) : null}
          </header>

          <div className="mt-8 flex flex-col gap-7">
            {sections.map((section) => (
              <section key={section.heading} className="flex flex-col gap-3">
                <h2 className="font-display text-xl font-bold tracking-tight">
                  {section.heading}
                </h2>
                {section.paragraphs?.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="text-sm leading-relaxed text-pretty text-muted-foreground sm:text-base"
                  >
                    {paragraph}
                  </p>
                ))}
                {section.bullets?.length ? (
                  <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed text-muted-foreground marker:text-primary sm:text-base">
                    {section.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                ) : null}
                {section.content}
              </section>
            ))}
          </div>
        </article>
      </div>
    </div>
  )
}
