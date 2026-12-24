import { IconPlayerPlayFilled } from "@tabler/icons-react"
import { Link } from "@tanstack/react-router"

import { COLLECTIONS, STUDIOS } from "@entities/media"
import { Separator } from "@shared/ui/separator"

const CATALOG_LINKS = COLLECTIONS.filter((collection) => collection.parentSlug === null)

const CURATED_LINKS = [
  { collection: "russian-movies", label: "Российские фильмы" },
  { collection: "foreign-movies", label: "Зарубежные фильмы" },
  { collection: "russian-series", label: "Российские сериалы" },
  { collection: "turkish-series", label: "Турецкие сериалы" },
  { collection: "anime-movies", label: "Аниме-фильмы" },
  { collection: "anime-series", label: "Аниме-сериалы" },
] as const

const INFO_LINKS = [
  { to: "/about", label: "О проекте" },
  { to: "/editorial-policy", label: "Редакционная политика" },
  { to: "/pravoobladateljam", label: "Правообладателям" },
  { to: "/privacy", label: "Конфиденциальность" },
] as const

export function Footer() {
  return (
    <footer className="mt-16 border-t bg-card/30">
      <div className="container grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr]">
        <div className="flex max-w-sm flex-col gap-4">
          <Link
            to="/"
            className="group flex w-fit items-center gap-2.5"
            aria-label="LORDFILM — на главную"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm transition-transform duration-300 group-hover:-rotate-6">
              <IconPlayerPlayFilled className="size-4" />
            </span>
            <span className="font-display text-base leading-none font-extrabold tracking-tight">
              LORDFILM
            </span>
          </Link>
          <p className="text-sm leading-relaxed text-pretty text-muted-foreground">
            Сервис не размещает и не хранит видеофайлы. Все данные взяты из открытых
            источников.
          </p>
        </div>

        <FooterColumn title="Каталог">
          {CATALOG_LINKS.map((collection) => (
            <FooterCollectionLink key={collection.slug} collection={collection.slug}>
              {collection.chipTitle}
            </FooterCollectionLink>
          ))}
        </FooterColumn>

        <FooterColumn title="Подборки">
          {CURATED_LINKS.map((link) => (
            <FooterCollectionLink key={link.collection} collection={link.collection}>
              {link.label}
            </FooterCollectionLink>
          ))}
          <Link
            to="/search"
            className="w-fit text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Поиск по каталогу
          </Link>
        </FooterColumn>

        <FooterColumn title="Студии">
          {STUDIOS.map((studio) => (
            <FooterCollectionLink key={studio.slug} collection={studio.slug}>
              {studio.name}
            </FooterCollectionLink>
          ))}
        </FooterColumn>

        <FooterColumn title="Информация">
          {INFO_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="w-fit text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </FooterColumn>
      </div>

      <Separator />

      <div className="container flex flex-col gap-2 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>© 2026 LORDFILM. Каталог фильмов и сериалов.</p>
      </div>
    </footer>
  )
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="font-display text-xs font-bold tracking-widest text-foreground uppercase">
        {title}
      </h3>
      <nav className="flex flex-col gap-2" aria-label={title}>
        {children}
      </nav>
    </div>
  )
}

function FooterCollectionLink({
  collection,
  children,
}: {
  collection: string
  children: React.ReactNode
}) {
  return (
    <Link
      to="/$collection"
      params={{ collection }}
      className="w-fit text-sm text-muted-foreground transition-colors hover:text-foreground"
    >
      {children}
    </Link>
  )
}
