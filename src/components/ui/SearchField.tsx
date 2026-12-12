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
  placeholder = 'Search usernames',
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
    <div className={cn('relative flex h-9 w-full items-center sm:w-[200px]', className)}>
      <Search aria-hidden className="pointer-events-none absolute left-3 size-3.5 text-muted-foreground" />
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
        className="h-9 w-full rounded-full bg-muted/70 pl-9 pr-8 text-sm text-foreground transition-[color,background-color,box-shadow] duration-150 placeholder:text-subtle-foreground hover:bg-muted focus-visible:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange('')}
          className="absolute right-1.5 inline-flex size-6 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-[color,background-color] hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
