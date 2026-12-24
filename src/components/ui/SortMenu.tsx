import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowUpDown, Check } from 'lucide-react'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { SORT_LABELS, SORT_ORDER } from '@/lib/results/query'
import type { SortKey } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Button } from './Button'

interface SortMenuProps {
  value: SortKey
  onChange: (value: SortKey) => void
}

/** Sort dropdown. Arrow keys move, Enter selects, Esc and an outside press close; focus returns to the trigger. */
export function SortMenu({ value, onChange }: SortMenuProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const menuId = useId()
  const reduceMotion = useReducedMotion()

  const menuItems = () => Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]') ?? [])

  useEffect(() => {
    if (!open) return
    menuRef.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus()

    const closeOnOutsidePress = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOnOutsidePress)
    return () => document.removeEventListener('pointerdown', closeOnOutsidePress)
  }, [open])

  const closeAndRefocus = () => {
    setOpen(false)
    triggerRef.current?.focus()
  }

  const onTriggerKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    setOpen(true)
  }

  const onMenuKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Tab') {
      setOpen(false)
      return
    }
    if (event.key === 'Escape') {
      event.preventDefault()
      closeAndRefocus()
      return
    }

    const items = menuItems()
    const current = items.findIndex((item) => item === document.activeElement)
    const targets: Record<string, number> = {
      ArrowDown: (current + 1) % items.length,
      ArrowUp: (current - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    }
    if (!(event.key in targets)) return
    event.preventDefault()
    items[targets[event.key]].focus()
  }

  return (
    <div ref={rootRef} className="relative inline-block shrink-0">
      <Button
        ref={triggerRef}
        variant="ghost"
        size="tool"
        leadingIcon={ArrowUpDown}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`Sort: ${SORT_LABELS[value]}`}
        onClick={() => setOpen(!open)}
        onKeyDown={onTriggerKeyDown}
        className={cn('[&_svg]:text-muted-foreground', open && 'bg-accent')}
      >
        {SORT_LABELS[value]}
      </Button>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-label="Sort by"
            onKeyDown={onMenuKeyDown}
            initial={{ opacity: 0, y: reduceMotion ? 0 : -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ duration: 0.15, ease: [0.2, 0.8, 0.2, 1] }}
            className="absolute left-0 top-full z-40 mt-1.5 w-52 rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-floating min-[900px]:left-auto min-[900px]:right-0"
          >
            {SORT_ORDER.map((option) => (
              <SortOption
                key={option}
                label={SORT_LABELS[option]}
                selected={option === value}
                onSelect={() => {
                  onChange(option)
                  closeAndRefocus()
                }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

interface SortOptionProps {
  label: string
  selected: boolean
  onSelect: () => void
}

function SortOption({ label, selected, onSelect }: SortOptionProps) {
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={selected}
      tabIndex={-1}
      onClick={onSelect}
      className={cn(
        'flex h-9 w-full cursor-pointer items-center gap-2 rounded-md px-2.5 text-left text-[13px] text-foreground transition-[background-color] duration-100 hover:bg-accent focus-visible:bg-accent focus-visible:outline-offset-0 pointer-coarse:h-11',
        selected && 'font-medium',
      )}
    >
      <span className="inline-flex size-4 items-center justify-center">
        {selected && <Check aria-hidden className="size-4" />}
      </span>
      {label}
    </button>
  )
}
