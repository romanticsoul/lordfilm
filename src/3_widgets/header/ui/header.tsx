import { ROUTES } from "@shared/config/routes"
import { Link } from "@shared/ui/link"

import { SearchInput } from "./search-input"

export function Header() {
  return (
    <header className="border-b py-4">
      <div className="container grid grid-cols-12 items-center gap-6">
        <Logo />
        <NavigationMenu />
        <SearchInput className="col-span-3" />
      </div>
    </header>
  )
}

function Logo() {
  return (
    <Link className="col-span-3 text-2xl font-black select-none" href={ROUTES.HOME}>
      LORDFILM
    </Link>
  )
}

function NavigationMenu() {
  return (
    <nav className="col-span-6 flex gap-8 *:font-medium">
      <Link href={ROUTES.MOVIES}>Фильмы</Link>
      <Link href={ROUTES.SERIES}>Сериалы</Link>
      <Link href={ROUTES.CARTOON}>Мультфильмы</Link>
      <Link href={ROUTES.ANIMATED_SERIES}>Мультсериалы</Link>
      <Link href={ROUTES.ANIME}>Аниме</Link>
    </nav>
  )
}
