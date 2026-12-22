import { cn, formatCompact, formatCount } from '@/lib/utils'

interface FilterChipProps {
  label: string
  count: number
  selected: boolean
  onClick: () => void
}

/** Pill toggle with label + mono count. */
export function FilterChip({ label, count, selected, onClick }: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        'inline-flex h-9 shrink-0 pointer-coarse:h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border px-4 text-[13px] font-medium transition-[color,background-color,border-color,opacity,transform] duration-150 ease-out-soft active:scale-[0.98]',
        selected
          ? 'border-primary bg-primary text-primary-foreground'
          : 'border-border bg-transparent text-foreground hover:border-input hover:bg-accent',
      )}
    >
      {label}
      <span
        title={formatCount(count)}
        className={cn('font-mono text-xs font-normal', selected ? 'text-primary-foreground/70' : 'text-subtle-foreground')}
      >
        {formatCompact(count)}
      </span>
    </button>
  )
}
