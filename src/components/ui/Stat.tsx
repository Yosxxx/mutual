import { cn, formatCompact, formatCount, formatShort } from '@/lib/utils'

interface StatProps {
  value: number
  label: string
  /** Draw the left hairline divider (use for every item but the first). */
  divider?: boolean
  className?: string
}

/** Big number + label. */
export function Stat({ value, label, divider = false, className }: StatProps) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1', divider && 'border-l border-border pl-6', className)}>
      <span className="sr-only">
        {formatCount(value)} {label}
      </span>
      <span aria-hidden title={formatCount(value)} className="text-[clamp(32px,5vw,44px)] font-medium leading-[1.1] tracking-[-0.04em] tabular-nums">
        {/* Phones: always short (1.3K); wider screens: full below 10,000. */}
        <span className="sm:hidden">{formatShort(value)}</span>
        <span className="max-sm:hidden">{formatCompact(value)}</span>
      </span>
      <span aria-hidden className="text-[13px] text-muted-foreground">
        {label}
      </span>
    </div>
  )
}
