import { Download } from 'lucide-react'
import type { Ref } from 'react'
import type { SortKey, TabKey } from '@/lib/types'
import { Button } from '@/components/ui/Button'
import { SearchField } from '@/components/ui/SearchField'
import { SortMenu } from '@/components/ui/SortMenu'
import { Tab, TabList } from '@/components/ui/Tabs'
import { TAB_LABELS, TAB_ORDER } from '@/lib/results/query'

interface ToolbarProps {
  counts: Record<TabKey, number>
  sort: SortKey
  onSort: (s: SortKey) => void
  q: string
  onQ: (q: string) => void
  searchRef?: Ref<HTMLInputElement>
  onExport: () => void
  exportDisabled: boolean
}

/** Must be rendered inside <Tabs>. Tabs left, tools right; wraps below 900px. */
export function Toolbar({ counts, sort, onSort, q, onQ, searchRef, onExport, exportDisabled }: ToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 min-[900px]:flex-nowrap min-[900px]:border-b min-[900px]:border-border">
      <div className="w-full max-[899px]:border-b max-[899px]:border-border min-[900px]:w-auto min-[900px]:shrink-0">
        <TabList
          aria-label="Result lists"
          className="gap-5 max-sm:overflow-x-auto max-sm:pb-px max-sm:[scrollbar-width:none] sm:gap-8"
        >
          {TAB_ORDER.map((t) => (
            <Tab key={t} value={t} label={TAB_LABELS[t]} count={counts[t]} />
          ))}
        </TabList>
      </div>
      <div className="flex w-full flex-wrap items-center gap-1.5 max-[899px]:pt-1 min-[900px]:w-auto min-[900px]:flex-nowrap">
        <SortMenu value={sort} onChange={onSort} className="shrink-0" />
        <SearchField
          ref={searchRef}
          value={q}
          onChange={onQ}
          className="max-sm:order-first sm:w-[200px] min-[900px]:w-[160px] min-[1100px]:w-[200px] min-[900px]:shrink"
        />
        <Button
          variant="ghost"
          size="sm"
          leadingIcon={Download}
          onClick={onExport}
          disabled={exportDisabled}
          className="h-9 shrink-0 rounded-full px-3 text-sm text-muted-foreground hover:text-foreground"
        >
          Export CSV
        </Button>
      </div>
    </div>
  )
}
