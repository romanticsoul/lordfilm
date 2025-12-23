"use client"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@shared/ui/combobox"

type SearchInputProps = React.ComponentProps<typeof ComboboxInput>

export function SearchInput(props: SearchInputProps) {
  const frameworks = ["Next.js", "SvelteKit", "Nuxt.js", "Remix", "Astro"] as const

  return (
    <Combobox items={frameworks}>
      <ComboboxInput placeholder="Найти фильм" {...props} />
      <ComboboxContent>
        <ComboboxEmpty>No items found.</ComboboxEmpty>
        <ComboboxList>
          {(item) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
