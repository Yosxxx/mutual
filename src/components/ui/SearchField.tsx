import { Search, X } from 'lucide-react'
import type { KeyboardEvent, RefObject } from 'react'

interface SearchFieldProps {
  value: string
  onChange: (value: string) => void
  ref: RefObject<HTMLInputElement | null>
}

/** Filter-as-you-type field. Esc or the ✕ button clears it and keeps focus in the field. */
export function SearchField({ value, onChange, ref }: SearchFieldProps) {
  const clear = () => {
    onChange('')
    ref.current?.focus()
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !value) return
    event.preventDefault()
    clear()
  }

  return (
    <div className="relative flex h-9 w-full items-center pointer-coarse:h-11 max-sm:order-first sm:w-[200px] min-[900px]:w-[160px] min-[900px]:shrink min-[1100px]:w-[200px]">
      <Search aria-hidden className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
      {/* 16px text on touch screens, or iOS zooms in on focus. */}
      <input
        ref={ref}
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Search usernames"
        aria-label="Search usernames"
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        className="h-full w-full rounded-full bg-muted/70 pl-9 pr-8 text-sm text-foreground transition-[color,background-color,box-shadow] duration-150 placeholder:text-subtle-foreground hover:bg-muted focus-visible:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:pr-11 pointer-coarse:text-base"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={clear}
          className="absolute right-1.5 inline-flex size-6 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-[color,background-color] hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5"
        >
          <X aria-hidden className="size-3.5" />
        </button>
      )}
    </div>
  )
}
