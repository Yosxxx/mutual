import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useId, useState, type ReactElement, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface TooltipProps {
  content: ReactNode
  /** The trigger. Wrapped in a span that listens for hover/focus and is described by the tip. */
  children: ReactElement
  className?: string
}

/** Minimal tooltip shown on hover and keyboard focus of its (possibly disabled / aria-disabled) child. */
export function Tooltip({ content, children, className }: TooltipProps) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const reduce = useReducedMotion()

  return (
    <span
      className={cn('relative inline-flex', className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
      aria-describedby={open ? id : undefined}
    >
      {children}
      <AnimatePresence>
        {open && (
          <motion.span
            id={id}
            role="tooltip"
            initial={{ opacity: 0, y: reduce ? 0 : 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="pointer-events-none absolute left-1/2 top-full z-50 mt-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-primary px-2.5 py-1.5 text-xs font-medium text-primary-foreground"
          >
            {content}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}
