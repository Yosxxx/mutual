import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface BadgeProps {
  destructive?: boolean
  children: ReactNode
}

/** Static label. Not interactive. */
export function Badge({ destructive = false, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-medium leading-none',
        destructive ? 'bg-destructive-muted text-destructive' : 'bg-secondary text-secondary-foreground',
      )}
    >
      {children}
    </span>
  )
}
