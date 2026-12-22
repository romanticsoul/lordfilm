import { IconChevronRight, IconMenu2, IconPlayerPlayFilled } from "@tabler/icons-react"
import { Link, useRouterState } from "@tanstack/react-router"
import { useState } from "react"

import { ThemeSwitcher } from "@features/theme-switcher"
import { cn } from "@shared/lib/utils"
import { Button } from "@shared/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@shared/ui/sheet"

import { SearchInput } from "./search-input"

const NAV_ITEMS = [
  { href: "/movies", collection: "movies", label: "Фильмы" },
  { href: "/series", collection: "series", label: "Сериалы" },
  { href: "/cartoon", collection: "cartoon", label: "Мультфильмы" },
  {
    href: "/animated-series",
    collection: "animated-series",
    label: "Мультсериалы",
  },
  { href: "/anime", collection: "anime", label: "Аниме" },
] as const

export function HeaderShell() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <div className="container flex h-16 items-center gap-3 sm:gap-4 xl:grid xl:grid-cols-[auto_auto_minmax(0,1fr)_auto] xl:gap-5">
        <Link
          to="/"
          className="group flex shrink-0 items-center gap-2.5"
          aria-label="LORDFILM — на главную"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm transition-transform duration-300 group-hover:-rotate-6">
            <IconPlayerPlayFilled className="size-4" />
          </span>
          <span className="font-display text-base leading-none font-extrabold tracking-tight sm:text-lg">
            LORDFILM
          </span>
        </Link>

        <nav
          className="hidden items-center gap-1 xl:flex"
          aria-label="Основная навигация"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                to="/$collection"
                params={{ collection: item.collection }}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <SearchInput className="hidden min-w-0 flex-1 lg:block" />

        <div className="ml-auto flex items-center gap-1.5 xl:ml-0">
          <ThemeSwitcher />

          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="xl:hidden"
                  aria-label="Открыть меню"
                />
              }
            >
              <IconMenu2 />
            </SheetTrigger>
            <SheetContent side="right" className="w-full gap-0 p-0 sm:max-w-sm">
              <SheetHeader className="border-b">
                <SheetTitle className="font-display text-base font-bold">
                  Навигация
                </SheetTitle>
                <SheetDescription>
                  Выберите раздел каталога или найдите нужный тайтл.
                </SheetDescription>
              </SheetHeader>

              <div className="flex flex-col gap-4 overflow-y-auto p-4">
                <SearchInput className="w-full" onNavigate={() => setMenuOpen(false)} />
                <nav className="flex flex-col gap-1" aria-label="Мобильная навигация">
                  {NAV_ITEMS.map((item) => {
                    const isActive = pathname === item.href
                    return (
                      <Link
                        key={item.href}
                        to="/$collection"
                        params={{ collection: item.collection }}
                        onClick={() => setMenuOpen(false)}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "flex items-center justify-between rounded-xl px-3 py-3 text-base font-medium transition-colors",
                          isActive
                            ? "bg-secondary text-foreground"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground",
                        )}
                      >
                        {item.label}
                        <IconChevronRight className="size-4" />
                      </Link>
                    )
                  })}
                </nav>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
