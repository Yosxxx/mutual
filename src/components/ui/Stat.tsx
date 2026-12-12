import gsap from 'gsap'
import { useEffect, useRef, useState } from 'react'
import { cn, formatCompact, formatCount, formatShort } from '@/lib/utils'
import { Skeleton } from './Skeleton'

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

interface StatProps {
  value: number
  label: string
  /** Draw the left hairline divider (use for every item but the first). */
  divider?: boolean
  className?: string
}

/** Big number + label. Counts up with GSAP (~0.8s); static under reduced motion. */
export function Stat({ value, label, divider = false, className }: StatProps) {
  const [reduced] = useState(prefersReducedMotion)
  const [display, setDisplay] = useState(reduced ? value : 0)
  const current = useRef(display)

  useEffect(() => {
    if (reduced) return
    const state = { n: current.current }
    const tween = gsap.to(state, {
      n: value,
      duration: 0.8,
      ease: 'power2.out',
      onUpdate: () => {
        current.current = Math.round(state.n)
        setDisplay(current.current)
      },
      onComplete: () => {
        current.current = value
        setDisplay(value)
      },
    })
    return () => {
      tween.kill()
    }
  }, [value, reduced])

  return (
    <div className={cn('flex min-w-0 flex-col gap-1', divider && 'border-l border-border pl-6', className)}>
      <span className="sr-only">
        {formatCount(value)} {label}
      </span>
      <span aria-hidden title={formatCount(value)} className="text-[clamp(32px,5vw,44px)] font-medium leading-[1.1] tracking-[-0.04em] tabular-nums">
        {/* Phones: always short (1.3K); wider screens: full below 10,000. */}
        <span className="sm:hidden">{formatShort(reduced ? value : display)}</span>
        <span className="max-sm:hidden">{formatCompact(reduced ? value : display)}</span>
      </span>
      <span aria-hidden className="text-[13px] text-muted-foreground">
        {label}
      </span>
    </div>
  )
}

/** Skeleton the same size as <Stat>. */
export function StatLoading({ divider = false, className }: { divider?: boolean; className?: string }) {
  return (
    <div
      role="presentation"
      className={cn('flex min-w-0 flex-col gap-1', divider && 'border-l border-border pl-6', className)}
    >
      <Skeleton className="h-[clamp(35px,5.5vw,48px)] w-[clamp(80px,10vw,120px)]" />
      <Skeleton className="h-[19px] w-16" />
    </div>
  )
}
