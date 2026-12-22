import { IconSearch } from "@tabler/icons-react"
import { useNavigate } from "@tanstack/react-router"
import { useServerFn } from "@tanstack/react-start"
import { useEffect, useRef, useState } from "react"

import { type MediaSuggestion, searchMediaSuggestions, TYPE_LABEL } from "@entities/media"
import { cn } from "@shared/lib/utils"
import { Button } from "@shared/ui/button"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@shared/ui/combobox"
import { AppImage } from "@shared/ui/image"
import { Separator } from "@shared/ui/separator"

const SUGGESTIONS_LIMIT = 8
const DEBOUNCE_MS = 180

type SearchInputProps = {
  className?: string
  onNavigate?: () => void
}

export function SearchInput({ className, onNavigate }: SearchInputProps) {
  const navigate = useNavigate()
  const anchorRef = useRef<HTMLDivElement>(null)
  const searchMedia = useServerFn(searchMediaSuggestions)
  const [inputValue, setInputValue] = useState("")
  const [items, setItems] = useState<MediaSuggestion[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [open, setOpen] = useState(false)

  const trimmedQuery = inputValue.trim()

  useEffect(() => {
    let cancelled = false
    const query = inputValue.trim()
    const timer = setTimeout(
      () => {
        // eslint-disable-next-line unicorn/consistent-function-scoping
        const loadSuggestions = async () => {
          setIsLoading(true)
          try {
            const result = await searchMedia({
              data: { query, limit: SUGGESTIONS_LIMIT },
            })
            if (!cancelled) setItems(result)
          } catch (error) {
            if (!cancelled) {
              console.error(error)
              setItems([])
            }
          } finally {
            if (!cancelled) setIsLoading(false)
          }
        }
        void loadSuggestions()
      },
      query ? DEBOUNCE_MS : 0,
    )

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [inputValue, searchMedia])

  function navigateToWatch(slug: string) {
    setOpen(false)
    setInputValue("")
    onNavigate?.()
    void navigate({ to: "/watch/$slug", params: { slug } })
  }

  function navigateToSearch() {
    setOpen(false)
    setInputValue("")
    onNavigate?.()
    void navigate({
      to: "/search",
      search: trimmedQuery ? { q: trimmedQuery } : {},
    })
  }

  return (
    <div ref={anchorRef} className={cn("relative w-full", className)}>
      <Combobox
        items={items}
        open={open}
        onOpenChange={setOpen}
        inputValue={inputValue}
        onInputValueChange={(value) => setInputValue(value)}
        onValueChange={(item: MediaSuggestion | null) => {
          if (item) navigateToWatch(item.slug)
        }}
        itemToStringLabel={(item: MediaSuggestion) => item.title}
        itemToStringValue={(item: MediaSuggestion) => item.slug}
        filter={() => true}
      >
        <ComboboxInput
          startAddon={<IconSearch className="size-4" />}
          placeholder="Найти фильм..."
          aria-label="Поиск по каталогу"
          showTrigger={false}
          showClear={inputValue.length > 0}
          className="w-full rounded-full border-border/70 bg-card/80 shadow-sm"
        />
        <ComboboxContent anchor={anchorRef} className="rounded-2xl">
          <ComboboxEmpty>{isLoading ? "Ищем..." : "Ничего не нашлось"}</ComboboxEmpty>
          <ComboboxList>
            {(item: MediaSuggestion) => (
              <ComboboxItem key={item.id} value={item} className="gap-3 rounded-xl py-2">
                <AppImage
                  src={item.poster}
                  alt=""
                  imageVariant="poster"
                  width={28}
                  height={42}
                  sizes="28px"
                  className="h-10 w-7 shrink-0 rounded-sm object-cover"
                />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-medium">{item.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {item.year} · {TYPE_LABEL[item.type]}
                  </span>
                </span>
              </ComboboxItem>
            )}
          </ComboboxList>
          <Separator />
          <div className="p-1">
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start"
              onClick={navigateToSearch}
            >
              <IconSearch data-icon="inline-start" />
              {trimmedQuery ? `Искать «${trimmedQuery}» в каталоге` : "Перейти в поиск"}
            </Button>
          </div>
        </ComboboxContent>
      </Combobox>
    </div>
  )
}
