import { Download } from 'lucide-react'
import type { RefObject } from 'react'
import { Button } from '@/components/ui/Button'
import { SearchField } from '@/components/ui/SearchField'
import { SortMenu } from '@/components/ui/SortMenu'
import { Tab, TabList } from '@/components/ui/Tabs'
import { TAB_LABELS, TAB_ORDER } from '@/lib/results/query'
import type { Analysis, SortKey } from '@/lib/types'

interface ToolbarProps {
  /** For the number on each tab. */
  analysis: Analysis
  sort: SortKey
  onSort: (sort: SortKey) => void
  search: string
  onSearch: (search: string) => void
  searchRef: RefObject<HTMLInputElement | null>
  onExport: () => void
  exportDisabled: boolean
}

/** Tabs left, tools right; the tools wrap to a second line below 900px. Must be rendered inside <Tabs>. */
export function Toolbar({
  analysis,
  sort,
  onSort,
  search,
  onSearch,
  searchRef,
  onExport,
  exportDisabled,
}: ToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 min-[900px]:flex-nowrap min-[900px]:border-b min-[900px]:border-border">
      <div className="w-full max-[899px]:border-b max-[899px]:border-border min-[900px]:w-auto min-[900px]:shrink-0">
        <TabList aria-label="Result lists">
          {TAB_ORDER.map((tab) => (
            <Tab key={tab} value={tab} label={TAB_LABELS[tab]} count={analysis[tab].length} />
          ))}
        </TabList>
      </div>
      <div className="flex w-full flex-wrap items-center gap-1.5 max-[899px]:pt-1 min-[900px]:w-auto min-[900px]:flex-nowrap">
        <SortMenu value={sort} onChange={onSort} />
        <SearchField ref={searchRef} value={search} onChange={onSearch} />
        <Button
          variant="ghost"
          size="tool"
          leadingIcon={Download}
          onClick={onExport}
          disabled={exportDisabled}
          className="text-muted-foreground hover:text-foreground"
        >
          Export CSV
        </Button>
      </div>
    </div>
  )
}
