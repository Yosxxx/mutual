import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowUpDown, Check } from 'lucide-react'
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import type { SortKey } from '@/lib/types'
import { cn } from '@/lib/utils'

export const SORT_OPTIONS: ReadonlyArray<{ value: SortKey; label: string }> = [
  { value: 'oldest', label: 'Oldest first' },
  { value: 'newest', label: 'Newest first' },
  { value: 'az', label: 'A to Z' },
  { value: 'za', label: 'Z to A' },
]

interface SortTriggerProps {
  valueLabel: string
  open: boolean
  menuId?: string
  onClick: () => void
  onKeyDown?: (e: KeyboardEvent<HTMLButtonElement>) => void
  ref?: Ref<HTMLButtonElement>
}

/** Ghost pill: "⇅ Oldest first" */
export function SortTrigger({ valueLabel, open, menuId, onClick, onKeyDown, ref }: SortTriggerProps) {
  return (
    <button
      ref={ref}
      type="button"
      aria-haspopup="menu"
      aria-expanded={open}
      aria-controls={open ? menuId : undefined}
      onClick={onClick}
      onKeyDown={onKeyDown}
      aria-label={`Sort: ${valueLabel}`}
      className={cn(
        'inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-sm text-muted-foreground transition-[color,background-color] duration-150 hover:bg-accent hover:text-foreground',
        open && 'bg-accent text-foreground',
      )}
    >
      <ArrowUpDown aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
      <span className="font-medium text-foreground">{valueLabel}</span>
    </button>
  )
}

interface MenuItemProps {
  selected: boolean
  onSelect: () => void
  children: ReactNode
  ref?: Ref<HTMLButtonElement>
}

export function MenuItem({ selected, onSelect, children, ref }: MenuItemProps) {
  return (
    <button
      ref={ref}
      type="button"
      role="menuitemradio"
      aria-checked={selected}
      tabIndex={-1}
      onClick={onSelect}
      className={cn(
        'flex h-9 w-full cursor-pointer items-center gap-2 rounded-md px-2.5 text-left text-[13px] text-foreground transition-[background-color] duration-100 hover:bg-accent focus-visible:bg-accent focus-visible:outline-offset-0',
        selected ? 'font-medium' : 'font-normal',
      )}
    >
      <span className="inline-flex size-4 items-center justify-center">
        {selected && <Check aria-hidden className="size-4" />}
      </span>
      {children}
    </button>
  )
}

interface SortMenuProps {
  value: SortKey
  onChange: (value: SortKey) => void
  className?: string
}

/** Sort dropdown. Arrow keys move, Enter selects, Esc closes, outside click closes, focus returns to trigger. */
export function SortMenu({ value, onChange, className }: SortMenuProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([])
  const menuId = useId()
  const reduce = useReducedMotion()
  const selectedIndex = Math.max(0, SORT_OPTIONS.findIndex((o) => o.value === value))
  const selectedLabel = SORT_OPTIONS[selectedIndex]?.label ?? ''

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false)
    if (returnFocus) triggerRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!open) return
    itemRefs.current[selectedIndex]?.focus()
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open, selectedIndex])

  const focusItem = (index: number) => {
    const n = SORT_OPTIONS.length
    itemRefs.current[((index % n) + n) % n]?.focus()
  }

  const onMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const current = itemRefs.current.findIndex((el) => el === document.activeElement)
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        focusItem(current + 1)
        break
      case 'ArrowUp':
        e.preventDefault()
        focusItem(current - 1)
        break
      case 'Home':
        e.preventDefault()
        focusItem(0)
        break
      case 'End':
        e.preventDefault()
        focusItem(SORT_OPTIONS.length - 1)
        break
      case 'Escape':
        e.preventDefault()
        e.stopPropagation()
        close(true)
        break
      case 'Tab':
        close(false)
        break
    }
  }

  const onTriggerKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setOpen(true)
    }
  }

  return (
    <div ref={rootRef} className={cn('relative inline-block', className)}>
      <SortTrigger
        ref={triggerRef}
        valueLabel={selectedLabel}
        open={open}
        menuId={menuId}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onTriggerKeyDown}
      />
      <AnimatePresence>
        {open && (
          <motion.div
            id={menuId}
            role="menu"
            aria-label="Sort by"
            onKeyDown={onMenuKeyDown}
            initial={{ opacity: 0, y: reduce ? 0 : -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ duration: 0.15, ease: [0.2, 0.8, 0.2, 1] }}
            className="absolute left-0 top-full z-40 mt-1.5 w-52 min-[900px]:left-auto min-[900px]:right-0 rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-floating"
          >
            {SORT_OPTIONS.map((option, i) => (
              <MenuItem
                key={option.value}
                ref={(el) => {
                  itemRefs.current[i] = el
                }}
                selected={option.value === value}
                onSelect={() => {
                  onChange(option.value)
                  close(true)
                }}
              >
                {option.label}
              </MenuItem>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
