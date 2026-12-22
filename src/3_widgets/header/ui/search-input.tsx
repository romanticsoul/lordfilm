/* eslint-disable jsx-a11y/prefer-tag-over-role -- ARIA combobox — корректная роль для поля с подсказками */
import { IconSearch, IconX } from "@tabler/icons-react"
import { Link, useNavigate } from "@tanstack/react-router"
import { useServerFn } from "@tanstack/react-start"
import { useEffect, useId, useRef, useState } from "react"

import { type MediaSuggestion, searchMediaSuggestions, TYPE_LABEL } from "@entities/media"
import { cn } from "@shared/lib/utils"
import { AppImage } from "@shared/ui/image"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@shared/ui/input-group"

const SUGGESTIONS_LIMIT = 8
const DEBOUNCE_MS = 180

type SearchInputProps = {
  className?: string
  onNavigate?: () => void
}

export function SearchInput({ className, onNavigate }: SearchInputProps) {
  const navigate = useNavigate()
  const listboxId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const skipFocusOpenRef = useRef(false)
  const searchMedia = useServerFn(searchMediaSuggestions)
  const [inputValue, setInputValue] = useState("")
  const [items, setItems] = useState<MediaSuggestion[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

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
            if (!cancelled) {
              setItems(result)
              setActiveIndex(-1)
            }
          } catch (error) {
            if (!cancelled) {
              console.error(error)
              setItems([])
              setActiveIndex(-1)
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

  useEffect(() => {
    if (!open || activeIndex < 0) return
    const item = items[activeIndex]
    if (!item) return
    document
      .getElementById(`${listboxId}-${item.id}`)
      ?.scrollIntoView({ block: "nearest" })
  }, [activeIndex, items, listboxId, open])

  function resetSearch() {
    setOpen(false)
    setInputValue("")
    setActiveIndex(-1)
    onNavigate?.()
  }

  function navigateToWatch(slug: string) {
    resetSearch()
    void navigate({ to: "/watch/$slug", params: { slug } })
  }

  function handleInputChange(event: React.ChangeEvent<HTMLInputElement>) {
    setInputValue(event.target.value)
    setActiveIndex(-1)
    setOpen(true)
  }

  function handleInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault()
      if (!open) setOpen(true)
      if (items.length === 0) return
      setActiveIndex((current) =>
        current < 0 ? 0 : Math.min(items.length - 1, current + 1),
      )
      return
    }

    if (event.key === "ArrowUp") {
      event.preventDefault()
      if (!open) setOpen(true)
      if (items.length === 0) return
      setActiveIndex((current) => (current <= 0 ? items.length - 1 : current - 1))
      return
    }

    if (event.key === "Enter" && open && activeIndex >= 0) {
      const item = items[activeIndex]
      if (item) {
        event.preventDefault()
        navigateToWatch(item.slug)
      }
      return
    }

    if (event.key === "Escape" && open) {
      event.preventDefault()
      setOpen(false)
      setActiveIndex(-1)
    }
  }

  function handleFocusOut(event: React.FocusEvent) {
    const next = event.relatedTarget
    if (next instanceof Node && rootRef.current?.contains(next)) return
    setOpen(false)
    setActiveIndex(-1)
  }

  function handleLinkKeyDown(event: React.KeyboardEvent<HTMLAnchorElement>) {
    if (event.key !== "Escape" || !open) return
    event.preventDefault()
    setOpen(false)
    setActiveIndex(-1)
    skipFocusOpenRef.current = true
    inputRef.current?.focus()
    skipFocusOpenRef.current = false
  }

  return (
    <div ref={rootRef} className={cn("relative block w-full", className)}>
      <InputGroup className="w-full rounded-full border-border/70 bg-card/80 shadow-sm">
        <InputGroupAddon align="inline-start">
          <IconSearch className="size-4" />
        </InputGroupAddon>
        <InputGroupInput
          ref={inputRef}
          value={inputValue}
          onChange={handleInputChange}
          onClick={() => setOpen(true)}
          onFocus={() => {
            if (!skipFocusOpenRef.current) setOpen(true)
          }}
          onBlur={handleFocusOut}
          onKeyDown={handleInputKeyDown}
          placeholder="Найти фильм..."
          aria-label="Поиск по каталогу"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={open ? listboxId : undefined}
          aria-activedescendant={
            activeIndex >= 0 && items[activeIndex]
              ? `${listboxId}-${items[activeIndex].id}`
              : undefined
          }
          autoComplete="off"
        />
        {inputValue ? (
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              size="icon-xs"
              tabIndex={-1}
              aria-label="Очистить поиск"
              onClick={() => {
                setInputValue("")
                setActiveIndex(-1)
                setOpen(true)
                inputRef.current?.focus()
              }}
            >
              <IconX className="pointer-events-none" />
            </InputGroupButton>
          </InputGroupAddon>
        ) : null}
      </InputGroup>

      {open ? (
        <div className="absolute inset-x-0 top-full z-50 mt-1.5 overflow-hidden rounded-2xl bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10">
          {items.length > 0 ? (
            <ul
              id={listboxId}
              aria-label="Результаты поиска"
              className="no-scrollbar max-h-72 overflow-y-auto overscroll-contain p-1"
            >
              {items.map((item, index) => (
                <li key={item.id}>
                  <Link
                    id={`${listboxId}-${item.id}`}
                    to="/watch/$slug"
                    params={{ slug: item.slug }}
                    onClick={resetSearch}
                    onMouseEnter={() => setActiveIndex(index)}
                    onFocus={() => setActiveIndex(index)}
                    onBlur={handleFocusOut}
                    onKeyDown={handleLinkKeyDown}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl px-2 py-2 text-sm transition-colors outline-none",
                      "hover:bg-accent hover:text-accent-foreground",
                      "focus-visible:bg-accent focus-visible:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                      index === activeIndex && "bg-accent text-accent-foreground",
                    )}
                  >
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
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-3 py-2.5 text-sm text-muted-foreground">
              {isLoading ? "Ищем..." : "Ничего не нашлось"}
            </p>
          )}
        </div>
      ) : null}
    </div>
  )
}
