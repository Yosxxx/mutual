import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

/** Muted block with a 1.2s opacity pulse (static under reduced motion). */
export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden className={cn('animate-skeleton rounded-md bg-muted motion-reduce:animate-none', className)} {...props} />
}
