import { IconSearch } from "@tabler/icons-react"
import { useNavigate } from "@tanstack/react-router"

import { cn } from "@shared/lib/utils"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@shared/ui/input-group"

import { SubmitButton } from "./submit-button"

type SearchFormProps = {
  defaultValue?: string
  className?: string
}

export function SearchForm({ defaultValue = "", className }: SearchFormProps) {
  const navigate = useNavigate()

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const value = formData.get("q")
    const query = typeof value === "string" ? value.trim() : ""

    void navigate({
      to: "/search",
      search: query ? { q: query } : {},
    })
  }

  return (
    <form
      action="/search"
      method="get"
      onSubmit={handleSubmit}
      className={cn("flex w-full items-center gap-2.5", className)}
    >
      <InputGroup className="h-12 flex-1 rounded-full border-border/80 bg-card pl-1 shadow-sm sm:h-14">
        <InputGroupAddon align="inline-start" className="pl-4">
          <IconSearch className="size-5" />
        </InputGroupAddon>
        <InputGroupInput
          name="q"
          defaultValue={defaultValue}
          placeholder="Что будем смотреть сегодня?"
          aria-label="Поиск по каталогу"
          className="text-base"
        />
      </InputGroup>
      <SubmitButton />
    </form>
  )
}
