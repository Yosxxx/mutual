import { ArrowRight } from 'lucide-react'
import { useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Button, ButtonLink } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageMessage } from '@/components/ui/PageTitle'
import { TabPanel, Tabs } from '@/components/ui/Tabs'
import { useToast } from '@/components/ui/Toast'
import {
  PAGE_SIZE,
  TAB_LABELS,
  applyFilter,
  applySearch,
  applySort,
  cleanSearch,
  countFilters,
  downloadCsv,
  listStatus,
  usefulFilters,
} from '@/lib/results/query'
import { useResultsQuery } from '@/lib/results/useResultsQuery'
import { useAnalysis } from '@/lib/store'
import type { Analysis, TabKey } from '@/lib/types'
import { Filters } from './results/Filters'
import { Headline } from './results/Headline'
import { ResultList } from './results/ResultList'
import { StatsRow } from './results/StatsRow'
import { Toolbar } from './results/Toolbar'

const EMPTY_TAB: Record<TabKey, { title: string; description: string }> = {
  notBack: {
    title: 'Everyone you follow follows you back.',
    description: 'Nobody to unfollow. Check again with a newer export later.',
  },
  fans: { title: 'No fans right now.', description: 'Everyone who follows you, you follow back.' },
  mutuals: { title: 'No mutuals yet.', description: 'Nobody you follow follows you back so far.' },
}

export default function Results() {
  const { analysis } = useAnalysis()
  return analysis ? <ResultsView analysis={analysis} /> : <NoResults />
}

/** /results opened without an export. */
function NoResults() {
  useEffect(() => {
    document.title = 'Results · mutual'
  }, [])

  return (
    <PageMessage
      title="Nothing to show yet."
      lead="Upload your Instagram export to see your results."
      action={
        <ButtonLink to="/upload" size="lg" trailingIcon={ArrowRight}>
          Upload your export
        </ButtonLink>
      }
    />
  )
}

function ResultsView({ analysis }: { analysis: Analysis }) {
  const { tab, sort, filter, q, setTab, setSort, setFilter, setQ } = useResultsQuery()
  const toast = useToast()
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    document.title = `${TAB_LABELS[tab]} · mutual`
  }, [tab])

  // The list may lag a moment behind the search field, so typing stays smooth with long lists.
  const searchText = useDeferredValue(q)
  const search = cleanSearch(searchText)

  const tabList = analysis[tab]
  const filterCounts = useMemo(() => countFilters(tabList, tab), [tabList, tab])
  const filters = usefulFilters(filterCounts, tabList.length, filter)
  // Sorting is the slow part, so it comes before the search: typing then only has to filter the sorted list.
  const sorted = useMemo(() => applySort(applyFilter(tabList, tab, filter), tab, sort), [tabList, tab, filter, sort])
  const list = useMemo(() => applySearch(sorted, search), [sorted, search])

  // Every new view starts again at the first page: a count saved for another view is ignored.
  const viewKey = `${tab}|${filter}|${sort}|${search}`
  const [page, setPage] = useState({ viewKey, visibleCount: PAGE_SIZE })
  const visibleCount = page.viewKey === viewKey ? page.visibleCount : PAGE_SIZE

  const { barRef, listRef } = useStartAtFirstRow(viewKey)

  const status = listStatus(Math.min(visibleCount, list.length), list.length, search && searchText.trim())

  const exportCsv = () => {
    const filename = downloadCsv(list, tab)
    toast({ title: 'CSV exported', description: filename })
  }

  const clearSearch = () => {
    setQ('')
    searchRef.current?.focus()
  }

  const renderList = () => {
    if (list.length > 0) {
      return (
        <ResultList
          list={list}
          tab={tab}
          search={search}
          visibleCount={visibleCount}
          status={status}
          onShow={(count) => setPage({ viewKey, visibleCount: count })}
        />
      )
    }
    if (tabList.length === 0) {
      return (
        <EmptyState
          variant="all-clear"
          title={EMPTY_TAB[tab].title}
          description={EMPTY_TAB[tab].description}
          action={
            <ButtonLink to="/upload" variant="outline" size="lg">
              Upload a newer export
            </ButtonLink>
          }
        />
      )
    }
    if (search) {
      return (
        <EmptyState
          variant="no-matches"
          title={status}
          description="Check the spelling, or search by part of the username."
          action={
            <Button variant="ghost" size="lg" onClick={clearSearch}>
              Clear search
            </Button>
          }
        />
      )
    }
    return (
      <EmptyState
        variant="all-clear"
        title="Nobody here for this filter."
        action={
          <Button variant="ghost" size="lg" onClick={() => setFilter('all')}>
            Show all
          </Button>
        }
      />
    )
  }

  return (
    <main id="main" className="mx-auto w-full max-w-[928px] px-6 pb-24">
      <Headline tab={tab} count={tabList.length} />
      <StatsRow analysis={analysis} />
      <Tabs value={tab} onValueChange={(value) => setTab(value as TabKey)}>
        {/* Stays pinned while the list scrolls, unless the window is too small for it (see `pinned` in index.css). */}
        <div
          ref={barRef}
          className="mt-12 bg-background sm:-mx-4 sm:mt-16 sm:px-4 sm:pt-3 pinned:sticky pinned:top-0 pinned:z-30"
        >
          <Toolbar
            analysis={analysis}
            sort={sort}
            onSort={setSort}
            search={q}
            onSearch={setQ}
            searchRef={searchRef}
            onExport={exportCsv}
            exportDisabled={list.length === 0}
          />
          {filters.length > 1 && <Filters options={filters} active={filter} onChange={setFilter} />}
        </div>
        {/* Always on the page, so screen readers also hear a search that finds nothing. */}
        <p role="status" className="sr-only">
          {status}
        </p>
        <div ref={listRef}>
          <TabPanel value={tab}>{renderList()}</TabPanel>
        </div>
      </Tabs>
    </main>
  )
}

/** A new view starts at its first row: if the pinned bar covers that row, scroll it back out. Otherwise stay put. */
function useStartAtFirstRow(viewKey: string) {
  const barRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const shownViewKey = useRef(viewKey)

  useLayoutEffect(() => {
    if (shownViewKey.current === viewKey) return
    shownViewKey.current = viewKey
    if (!barRef.current || !listRef.current) return

    const barBottom = barRef.current.getBoundingClientRect().bottom
    const listTop = listRef.current.getBoundingClientRect().top
    const covered = barBottom - listTop
    if (covered > 1) window.scrollBy({ top: -covered, behavior: 'instant' })
  }, [viewKey])

  return { barRef, listRef }
}
