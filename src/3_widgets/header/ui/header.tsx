import { ROUTES } from "@shared/config/routes"
import { Link } from "@shared/ui/link"

export function Header() {
  return (
    <header className="border-b py-4">
      <div className="container grid-cols-12">
        <Logo />
        <NavigationMenu />
      </div>
    </header>
  )
}

function Logo() {
  return (
    <Link className="text-2xl font-black select-none" href={ROUTES.HOME}>
      LORDFILM
    </Link>
  )
}

function NavigationMenu() {
  return (
    <nav>
      <Link href={ROUTES.MOVIES}></Link>
      <Link href={ROUTES.SERIES}></Link>
      <Link href={ROUTES.CARTOON}></Link>
      <Link href={ROUTES.ANIMATED_SERIES}></Link>
      <Link href={ROUTES.ANIME}></Link>
    </nav>
  )
}
