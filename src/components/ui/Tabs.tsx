import { createContext, useContext, useId, type KeyboardEvent, type ReactNode } from 'react'
import { cn, formatCompact, formatCount } from '@/lib/utils'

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
}

/** Controlled tabs root. Compose with TabList + Tab + TabPanel. */
export function Tabs({ value, onValueChange, children }: TabsProps) {
  const baseId = useId()
  return (
    <TabsContext.Provider value={{ value, onValueChange, baseId }}>
      {children}
    </TabsContext.Provider>
  )
}

interface TabListProps {
  'aria-label': string
  children: ReactNode
}

/** One line of tabs; on phones it scrolls sideways when it doesn't fit. */
export function TabList({ children, ...props }: TabListProps) {
  const { onValueChange } = useTabs()

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'))
    const current = tabs.findIndex((tab) => tab === document.activeElement)
    const targets: Record<string, number> = {
      ArrowRight: (current + 1) % tabs.length,
      ArrowLeft: (current - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }
    if (!(event.key in targets)) return
    event.preventDefault()

    const target = tabs[targets[event.key]]
    target.focus()
    onValueChange(target.dataset.value ?? '')
  }

  return (
    <div
      role="tablist"
      onKeyDown={onKeyDown}
      className="flex items-center gap-4 max-sm:-mx-6 max-sm:overflow-x-auto max-sm:px-6 max-sm:pb-px max-sm:[scrollbar-width:none] sm:gap-8"
      {...props}
    >
      {children}
    </div>
  )
}

interface TabProps {
  value: string
  label: string
  count: number
}

export function Tab({ value, label, count }: TabProps) {
  const ctx = useTabs()
  const active = ctx.value === value

  return (
    <button
      type="button"
      role="tab"
      id={tabId(ctx.baseId, value)}
      aria-selected={active}
      // Only the active tab's panel is on the page.
      aria-controls={active ? panelId(ctx.baseId, value) : undefined}
      tabIndex={active ? 0 : -1}
      data-value={value}
      onClick={() => ctx.onValueChange(value)}
      className={cn(
        'group relative inline-flex h-12 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap text-[15px] transition-[color] duration-150 focus-visible:outline-offset-[-2px]',
        active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
      )}
    >
      {/* A hidden medium-weight copy reserves the width, so the active weight change never shifts the other tabs. */}
      <span className="inline-grid">
        <span className={cn('col-start-1 row-start-1', active && 'font-medium')}>{label}</span>
        <span aria-hidden className="invisible col-start-1 row-start-1 font-medium">
          {label}
        </span>
      </span>
      <span title={formatCount(count)} className={cn('font-mono text-xs', active ? 'text-brand' : 'text-subtle-foreground')}>
        {formatCompact(count)}
      </span>
      {/* The underline sits on the toolbar's divider line (no extra height); no slide between tabs. */}
      <span
        aria-hidden
        className={cn(
          'absolute inset-x-0 -bottom-px h-[1.5px] transition-[opacity] duration-150',
          active ? 'bg-foreground' : 'bg-border opacity-0 group-hover:opacity-100',
        )}
      />
    </button>
  )
}

interface TabPanelProps {
  value: string
  children: ReactNode
}

/** Renders only when its tab is active; linked to the tab via aria-labelledby. */
export function TabPanel({ value, children }: TabPanelProps) {
  const ctx = useTabs()
  if (ctx.value !== value) return null
  return (
    <div role="tabpanel" id={panelId(ctx.baseId, value)} aria-labelledby={tabId(ctx.baseId, value)}>
      {children}
    </div>
  )
}
