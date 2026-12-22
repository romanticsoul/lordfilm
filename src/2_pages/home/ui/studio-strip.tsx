import { Link } from "@tanstack/react-router"

import { STUDIOS } from "@entities/media"
import { cn } from "@shared/lib/utils"
import { Card, CardDescription, CardHeader, CardTitle } from "@shared/ui/card"
import { SectionHeading } from "@shared/ui/section-heading"

const WORDMARK_CLASS: Record<string, string> = {
  Netflix: "font-display text-2xl font-black tracking-tighter uppercase",
  HBO: "font-display text-xl font-black tracking-[0.3em]",
  "Prime Video": "font-display text-lg font-bold tracking-tight lowercase",
  "Apple TV+": "text-2xl font-semibold tracking-tight",
  "Disney+": "font-display text-2xl font-bold tracking-tight",
  Hulu: "font-display text-2xl font-black tracking-tighter lowercase",
}

export function StudioStrip() {
  return (
    <section className="container py-7" aria-labelledby="studios-heading">
      <SectionHeading
        id="studios-heading"
        title="Популярные студии"
        description="Шоу и сериалы, которые задают тон индустрии"
      />

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {STUDIOS.map((studio) => (
          <li key={studio.slug}>
            <Link
              to="/$collection"
              params={{ collection: studio.slug }}
              className="group block h-full rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Card className="h-full gap-0 rounded-2xl bg-card/60 py-0 transition-all duration-300 group-hover:-translate-y-1 group-hover:ring-primary/50">
                <CardHeader className="items-center gap-2 py-7 text-center">
                  <CardTitle
                    className={cn(
                      "text-foreground transition-colors group-hover:text-primary",
                      WORDMARK_CLASS[studio.name],
                    )}
                  >
                    {studio.name}
                  </CardTitle>
                  <CardDescription className="text-xs">{studio.hint}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
