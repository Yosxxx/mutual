import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

const CLOSE_DELAY = 150 // ms; time to move the mouse from the word to the card

interface HoverCardProps {
  /** The underlined word in the sentence. */
  trigger: ReactNode
  /** Names the card for screen readers. */
  label: string
  children: ReactNode
}

/**
 * A card behind a word in running text. Opens on mouse hover, and on click, tap or Enter so it works without a mouse.
 * A click keeps it open until the next click, a press outside, or Esc.
 * From 640px it is centred above the word; on phones it fills the nearest positioned parent, so give that `relative`.
 */
export function HoverCard({ trigger, label, children }: HoverCardProps) {
  const [mode, setMode] = useState<'closed' | 'hover' | 'pinned'>('closed')
  const rootRef = useRef<HTMLSpanElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const id = useId()
  const reduce = useReducedMotion()
  const open = mode !== 'closed'

  useEffect(() => () => window.clearTimeout(timer.current), [])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setMode('closed')
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMode('closed')
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const onEnter = (e: ReactPointerEvent) => {
    if (e.pointerType !== 'mouse') return
    window.clearTimeout(timer.current)
    setMode((m) => (m === 'closed' ? 'hover' : m))
  }
  const onLeave = (e: ReactPointerEvent) => {
    if (e.pointerType !== 'mouse') return
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMode((m) => (m === 'hover' ? 'closed' : m)), CLOSE_DELAY)
  }

  return (
    <span
      ref={rootRef}
      // While closing, only the word reacts, so moving over the fading card can't reopen it.
      className={cn('inline-block sm:relative', !open && 'pointer-events-none')}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setMode((m) => (m === 'pinned' ? 'closed' : 'pinned'))}
        className="pointer-events-auto relative cursor-pointer rounded-sm font-medium text-foreground underline decoration-dotted decoration-1 underline-offset-4 hover:decoration-solid pointer-coarse:after:absolute pointer-coarse:after:-inset-3"
      >
        {trigger}
      </button>
      <AnimatePresence>
        {open && (
          <motion.span
            id={id}
            role="group"
            aria-label={label}
            initial={{ opacity: 0, y: reduce ? 0 : 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ duration: 0.15, ease: [0.2, 0.8, 0.2, 1] }}
            className="absolute bottom-full left-0 z-40 mb-2 block w-full rounded-xl border border-input bg-popover p-3 text-popover-foreground shadow-floating sm:left-1/2 sm:w-[300px] sm:p-4 sm:-translate-x-1/2"
          >
            {children}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}
