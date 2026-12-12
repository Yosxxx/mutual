import { cn } from '@/lib/utils'

interface LogoProps {
  /** Render only the two-ring mark (use at 24px and below). */
  markOnly?: boolean
  className?: string
}

export function Logo({ markOnly = false, className }: LogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 text-foreground', className)}>
      <svg
        viewBox="0 0 34 22"
        width="34"
        height="22"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        aria-hidden={markOnly ? undefined : true}
        role={markOnly ? 'img' : undefined}
        aria-label={markOnly ? 'mutual.' : undefined}
        className="shrink-0"
      >
        <circle cx="11" cy="11" r="8.7" />
        <circle cx="23" cy="11" r="8.7" />
      </svg>
      {!markOnly && <span className="text-[20px] font-medium leading-none tracking-[-0.03em]">mutual.</span>}
    </span>
  )
}
