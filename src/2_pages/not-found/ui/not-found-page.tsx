import { IconArrowLeft, IconMovieOff } from "@tabler/icons-react"
import { Link } from "@tanstack/react-router"

import { buttonLinkClass } from "@shared/ui/button-link"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@shared/ui/empty"

export function NotFoundPage() {
  return (
    <>
      <meta name="robots" content="noindex, follow" />
      <section className="container flex min-h-[60vh] items-center justify-center py-16">
        <Empty className="max-w-xl border border-dashed bg-card/40 p-10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconMovieOff />
            </EmptyMedia>
            <EmptyTitle className="font-display text-2xl font-bold">
              Страница не найдена
            </EmptyTitle>
            <EmptyDescription className="text-base">
              Возможно, ссылка устарела или такой страницы никогда не было. Загляните в
              каталог — там точно есть что посмотреть.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="flex-row flex-wrap justify-center">
            <Link to="/" className={buttonLinkClass({})}>
              <IconArrowLeft data-icon="inline-start" />
              На главную
            </Link>
            <Link
              to="/$collection"
              params={{ collection: "movies" }}
              className={buttonLinkClass({ variant: "outline" })}
            >
              В каталог фильмов
            </Link>
          </EmptyContent>
        </Empty>
      </section>
    </>
  )
}
