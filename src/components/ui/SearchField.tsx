import { Search, X } from 'lucide-react'
import { Fragment, useId, type KeyboardEvent, type Ref } from 'react'
import { cn } from '@/lib/utils'

interface SearchFieldProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  /** Accessible name (defaults to the placeholder). */
  label?: string
  className?: string
  ref?: Ref<HTMLInputElement>
}

/** Filter-as-you-type field. Esc or the ✕ button clears it. */
export function SearchField({
  value,
  onChange,
  placeholder = 'Filter usernames',
  label,
  className,
  ref,
}: SearchFieldProps) {
  const id = useId()

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape' && value) {
      e.preventDefault()
      onChange('')
    }
  }

  return (
    <div
      className={cn(
        'group relative flex h-10 w-full items-center rounded-lg border border-input bg-transparent text-sm transition-[background-color,border-color] duration-150 hover:bg-accent focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring sm:w-[220px]',
        className,
      )}
    >
      <Search aria-hidden className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
      <input
        ref={ref}
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        aria-label={label ?? placeholder}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        className="h-full w-full rounded-lg bg-transparent pl-9 pr-9 text-foreground outline-none placeholder:text-muted-foreground"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange('')}
          className="absolute right-1.5 inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-[color,background-color] hover:bg-muted hover:text-foreground"
        >
          <X aria-hidden className="size-3.5" />
        </button>
      )}
    </div>
  )
}

interface HighlightProps {
  text: string
  /** Substring to mark (case-insensitive, first match). */
  query?: string
}

/** Wraps the first match of `query` in <mark>. */
export function Highlight({ text, query }: HighlightProps) {
  const q = query?.trim()
  if (!q) return <>{text}</>
  const i = text.toLowerCase().indexOf(q.toLowerCase())
  if (i === -1) return <>{text}</>
  return (
    <Fragment>
      {text.slice(0, i)}
      <mark className="rounded-sm bg-brand-muted text-foreground">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </Fragment>
  )
}
