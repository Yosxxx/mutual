import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { X } from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

const DURATION = 4000

export interface ToastInput {
  title: string
  description?: string
}

interface ToastItem extends ToastInput {
  id: number
}

type ToastFn = (input: ToastInput) => void

const ToastContext = createContext<ToastFn | null>(null)

/** `const toast = useToast(); toast({ title, description })` */
export function useToast(): ToastFn {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
  return ctx
}

/** Provides `toast()` and renders the bottom-right viewport. One toast at a time. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<ToastItem | null>(null)
  const counter = useRef(0)

  const toast = useCallback<ToastFn>((input) => {
    counter.current += 1
    setCurrent({ ...input, id: counter.current })
  }, [])

  const dismiss = useCallback(() => setCurrent(null), [])

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-6 bottom-6 z-50 flex justify-end sm:inset-x-auto sm:right-6"
      >
        <AnimatePresence mode="wait">
          {current && <ToastCard key={current.id} item={current} onDismiss={dismiss} />}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

function ToastCard({ item, onDismiss }: { item: ToastItem; onDismiss: () => void }) {
  const reduce = useReducedMotion()
  const remaining = useRef(DURATION)
  const startedAt = useRef(0)
  const timer = useRef<number | undefined>(undefined)

  const start = useCallback(() => {
    startedAt.current = Date.now()
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(onDismiss, remaining.current)
  }, [onDismiss])

  const pause = useCallback(() => {
    window.clearTimeout(timer.current)
    remaining.current = Math.max(500, remaining.current - (Date.now() - startedAt.current))
  }, [])

  useEffect(() => {
    start()
    return () => window.clearTimeout(timer.current)
  }, [start])

  return (
    <motion.div
      data-toast=""
      initial={{ opacity: 0, y: reduce ? 0 : 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
      onMouseEnter={pause}
      onMouseLeave={start}
      onFocus={pause}
      onBlur={start}
      className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-border bg-popover p-4 pr-3 text-popover-foreground shadow-floating"
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{item.title}</p>
        {item.description && <p className="mt-0.5 break-words text-[13px] text-muted-foreground">{item.description}</p>}
      </div>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={onDismiss}
        className="relative inline-flex size-7 shrink-0 pointer-coarse:after:absolute pointer-coarse:after:-inset-2 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-[color,background-color] hover:bg-accent hover:text-foreground"
      >
        <X aria-hidden className="size-3.5" />
      </button>
    </motion.div>
  )
}
