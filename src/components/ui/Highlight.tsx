interface HighlightProps {
  text: string
  /** Lowercase text to mark; empty marks nothing. */
  match: string
}

/** Marks the first place `match` appears in `text`. */
export function Highlight({ text, match }: HighlightProps) {
  const start = text.toLowerCase().indexOf(match)
  if (!match || start === -1) return text

  const end = start + match.length
  return (
    <>
      {text.slice(0, start)}
      <mark className="bg-transparent text-brand underline decoration-1 underline-offset-2">{text.slice(start, end)}</mark>
      {text.slice(end)}
    </>
  )
}
