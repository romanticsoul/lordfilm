import { IconRefresh } from "@tabler/icons-react"
import { useRouter } from "@tanstack/react-router"
import { useEffect } from "react"

import { Button } from "@shared/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@shared/ui/empty"

type ErrorPageProps = {
  error: unknown
  reset: () => void
}

export function ErrorPage({ error, reset }: ErrorPageProps) {
  const router = useRouter()

  useEffect(() => {
    console.error(error)
  }, [error])

  function handleRetry() {
    reset()
    void router.invalidate()
  }

  return (
    <>
      <meta name="robots" content="noindex, follow" />
      <section className="container flex min-h-[60vh] items-center justify-center py-16">
        <Empty className="max-w-xl border border-dashed bg-card/40 p-10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconRefresh />
            </EmptyMedia>
            <EmptyTitle className="font-display text-2xl font-bold">
              Что-то пошло не так
            </EmptyTitle>
            <EmptyDescription className="text-base">
              Не удалось загрузить этот раздел. Попробуйте обновить страницу — возможно,
              проблема временная.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button onClick={handleRetry}>
              <IconRefresh data-icon="inline-start" />
              Попробовать снова
            </Button>
          </EmptyContent>
        </Empty>
      </section>
    </>
  )
}
