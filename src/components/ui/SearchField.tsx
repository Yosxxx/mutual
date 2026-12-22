import { Search, X } from 'lucide-react'
import { Fragment, useImperativeHandle, useRef, type KeyboardEvent, type Ref } from 'react'
import { cn } from '@/lib/utils'

interface SearchFieldProps {
  value: string
  onChange: (value: string) => void
  className?: string
  ref?: Ref<HTMLInputElement>
}

/** Filter-as-you-type field. Esc or the ✕ button clears it and keeps focus in the field. 16px on touch, or iOS zooms in. */
export function SearchField({
  value,
  onChange,
  className,
  ref,
}: SearchFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  useImperativeHandle(ref, () => inputRef.current!)

  const clear = () => {
    onChange('')
    inputRef.current?.focus()
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape' && value) {
      e.preventDefault()
      clear()
    }
  }

  return (
    <div className={cn('relative flex h-9 pointer-coarse:h-11 w-full items-center sm:w-[200px]', className)}>
      <Search aria-hidden className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Search usernames"
        aria-label="Search usernames"
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        className="h-full w-full rounded-full bg-muted/70 pl-9 pr-8 pointer-coarse:pr-11 text-sm pointer-coarse:text-base text-foreground transition-[color,background-color,box-shadow] duration-150 placeholder:text-subtle-foreground hover:bg-muted focus-visible:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={clear}
          className="absolute right-1.5 inline-flex size-6 pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-[color,background-color] hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
      <mark className="bg-transparent text-brand underline decoration-1 underline-offset-2">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </Fragment>
  )
}
