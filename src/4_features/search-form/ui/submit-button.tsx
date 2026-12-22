import { IconSearch } from "@tabler/icons-react"
import { useRouterState } from "@tanstack/react-router"

import { Button } from "@shared/ui/button"
import { Spinner } from "@shared/ui/spinner"

export function SubmitButton() {
  const isPending = useRouterState({ select: (state) => state.isLoading })

  return (
    <Button
      type="submit"
      size="lg"
      disabled={isPending}
      className="h-12 shrink-0 rounded-full px-5 sm:h-14 sm:px-7"
    >
      {isPending ? (
        <Spinner data-icon="inline-start" />
      ) : (
        <IconSearch data-icon="inline-start" />
      )}
      <span>{isPending ? "Ищем…" : "Найти"}</span>
    </Button>
  )
}
