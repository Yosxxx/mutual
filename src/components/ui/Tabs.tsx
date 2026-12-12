import { motion, useReducedMotion } from 'motion/react'
import { createContext, useContext, useId, type KeyboardEvent, type ReactNode } from 'react'
import { cn, formatCount } from '@/lib/utils'

interface TabsContextValue {
  value: string
  onValueChange: (value: string) => void
  baseId: string
}

const TabsContext = createContext<TabsContextValue | null>(null)

function useTabs() {
  const ctx = useContext(TabsContext)
  if (!ctx) throw new Error('Tab components must be used inside <Tabs>')
  return ctx
}

const tabId = (baseId: string, value: string) => `${baseId}-tab-${value}`
const panelId = (baseId: string, value: string) => `${baseId}-panel-${value}`

interface TabsProps {
  value: string
  onValueChange: (value: string) => void
  children: ReactNode
  className?: string
}

/** Controlled tabs root. Compose with TabList + Tab + TabPanel. */
export function Tabs({ value, onValueChange, children, className }: TabsProps) {
  const baseId = useId()
  return (
    <TabsContext.Provider value={{ value, onValueChange, baseId }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  )
}

interface TabListProps {
  'aria-label': string
  children: ReactNode
  className?: string
}

export function TabList({ children, className, ...props }: TabListProps) {
  const { onValueChange } = useTabs()

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End']
    if (!keys.includes(e.key)) return
    const tabs = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'))
    if (tabs.length === 0) return
    const current = tabs.findIndex((t) => t === document.activeElement)
    let next = current
    if (e.key === 'ArrowRight') next = (current + 1) % tabs.length
    if (e.key === 'ArrowLeft') next = (current - 1 + tabs.length) % tabs.length
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = tabs.length - 1
    e.preventDefault()
    const target = tabs[next]
    if (!target) return
    target.focus()
    const value = target.dataset.value
    if (value) onValueChange(value)
  }

  return (
    <div role="tablist" onKeyDown={onKeyDown} className={cn('flex items-center gap-6 sm:gap-8', className)} {...props}>
      {children}
    </div>
  )
}

interface TabProps {
  value: string
  label: string
  /** Mono count after the label. */
  count?: number
}

export function Tab({ value, label, count }: TabProps) {
  const ctx = useTabs()
  const reduce = useReducedMotion()
  const active = ctx.value === value

  return (
    <button
      type="button"
      role="tab"
      id={tabId(ctx.baseId, value)}
      aria-selected={active}
      aria-controls={panelId(ctx.baseId, value)}
      tabIndex={active ? 0 : -1}
      data-value={value}
      onClick={() => ctx.onValueChange(value)}
      className={cn(
        'group relative inline-flex h-12 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-sm text-[15px] transition-[color] duration-150',
        active ? 'font-medium text-foreground' : 'text-muted-foreground hover:text-foreground',
      )}
    >
      {label}
      {count !== undefined && (
        <span className={cn('font-mono text-xs', active ? 'text-brand' : 'text-subtle-foreground')}>{formatCount(count)}</span>
      )}
      {active ? (
        <motion.span
          layoutId={`${ctx.baseId}-underline`}
          transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 500, damping: 40 }}
          className="absolute inset-x-0 -bottom-px h-[1.5px] bg-foreground"
          aria-hidden
        />
      ) : (
        <span
          aria-hidden
          className="absolute inset-x-0 -bottom-px h-[1.5px] bg-border opacity-0 transition-[opacity] duration-150 group-hover:opacity-100"
        />
      )}
    </button>
  )
}

interface TabPanelProps {
  value: string
  children: ReactNode
  className?: string
}

/** Renders only when its tab is active; linked to the tab via aria-labelledby. */
export function TabPanel({ value, children, className }: TabPanelProps) {
  const ctx = useTabs()
  if (ctx.value !== value) return null
  return (
    <div role="tabpanel" id={panelId(ctx.baseId, value)} aria-labelledby={tabId(ctx.baseId, value)} className={className}>
      {children}
    </div>
  )
}
