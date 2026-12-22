import { useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import type { Analysis, TabKey } from '@/lib/types'
import { useAnalysis } from '@/lib/store'
import { useResultsQuery } from '@/lib/results/useResultsQuery'
import {
  PAGE_SIZE,
  TAB_LABELS,
  TAB_ORDER,
  applyFilter,
  applySearch,
  applySort,
  downloadCsv,
  filtersFor,
  listStatus,
  normaliseQuery,
  tabAccounts,
} from '@/lib/results/query'
import { ScrollJump } from '@/components/layout/ScrollJump'
import { Button, ButtonLink } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { FilterChip } from '@/components/ui/FilterChip'
import { PageMessage } from '@/components/ui/PageTitle'
import { TabPanel, Tabs } from '@/components/ui/Tabs'
import { useToast } from '@/components/ui/Toast'
import { Headline } from './results/Headline'
import { ResultList } from './results/ResultList'
import { StatsRow } from './results/StatsRow'
import { Toolbar } from './results/Toolbar'

const shell = 'mx-auto w-full max-w-[928px] px-6 pb-24'

const ALL_CLEAR: Record<TabKey, { title: string; description: string }> = {
  notBack: {
    title: 'Everyone you follow follows you back.',
    description: 'Nobody to unfollow. Check again with a newer export later.',
  },
  fans: { title: 'No fans right now.', description: 'Everyone who follows you, you follow back.' },
  mutuals: { title: 'No mutuals yet.', description: 'Nobody you follow follows you back so far.' },
}

const isTab = (v: string): v is TabKey => TAB_ORDER.some((t) => t === v)

export default function Results() {
  const { analysis } = useAnalysis()
  return analysis ? <ResultsView analysis={analysis} /> : <NoResults />
}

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
  const dq = useDeferredValue(q)
  const searchRef = useRef<HTMLInputElement>(null)
  const filtersRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.title = `${TAB_LABELS[tab]} · mutual`
  }, [tab])

  // On phones the chips are one scrolling row: keep the active one in view.
  useEffect(() => {
    const row = filtersRef.current
    const chip = row?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (row && chip) row.scrollLeft = chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2
  }, [tab, filter])

  const tabList = useMemo(() => tabAccounts(analysis, tab), [analysis, tab])
  const filtered = useMemo(() => applyFilter(tabList, tab, filter), [tabList, tab, filter])
  const searched = useMemo(() => applySearch(filtered, dq), [filtered, dq])
  const list = useMemo(() => applySort(searched, tab, sort), [searched, tab, sort])
  // Only offer chips that would change the list: hide 0-count chips and ones matching everyone (the active chip always stays).
  const filterCounts = useMemo(
    () =>
      filtersFor(tab)
        .map((f) => ({ ...f, count: applyFilter(tabList, tab, f.key).length }))
        .filter((f) => f.key === 'all' || f.key === filter || (f.count > 0 && f.count < tabList.length)),
    [tabList, tab, filter],
  )
  const counts: Record<TabKey, number> = {
    notBack: analysis.notBack.length,
    fans: analysis.fans.length,
    mutuals: analysis.mutuals.length,
  }

  // Page size resets whenever the view changes (derived from a key, no effect needed).
  const viewKey = `${tab}|${filter}|${sort}|${dq}`
  const [page, setPage] = useState({ key: viewKey, count: PAGE_SIZE })
  const count = page.key === viewKey ? page.count : PAGE_SIZE

  // A new list starts at its first row. When the pinned bar covers that row, scroll it back out; otherwise stay put.
  const barRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const shownKey = useRef(viewKey)
  useLayoutEffect(() => {
    if (shownKey.current === viewKey) return
    shownKey.current = viewKey
    if (!barRef.current || !listRef.current) return
    const hidden = barRef.current.getBoundingClientRect().bottom - listRef.current.getBoundingClientRect().top
    if (hidden > 1) window.scrollBy({ top: -hidden, behavior: 'instant' })
  }, [viewKey])

  const onExport = () => {
    if (list.length === 0) return
    const filename = downloadCsv(list, tab)
    toast({ title: 'CSV exported', description: filename })
  }

  const clearSearch = () => {
    setQ('')
    searchRef.current?.focus()
  }

  const searching = normaliseQuery(dq) !== ''
  const status = listStatus(Math.min(count, list.length), list.length, searching ? dq.trim() : '')

  let body
  if (tabList.length === 0) {
    const c = ALL_CLEAR[tab]
    body = (
      <EmptyState
        variant="all-clear"
        title={c.title}
        description={c.description}
        action={
          <ButtonLink to="/upload" variant="outline" size="lg">
            Upload a newer export
          </ButtonLink>
        }
      />
    )
  } else if (list.length === 0 && searching) {
    body = (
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
  } else if (list.length === 0) {
    body = (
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
  } else {
    body = (
      <ResultList
        list={list}
        tab={tab}
        q={dq}
        count={count}
        status={status}
        onCount={(n) => setPage({ key: viewKey, count: n })}
      />
    )
  }

  return (
    <main id="main" className={shell}>
      <Headline tab={tab} count={tabList.length} />
      <StatsRow analysis={analysis} />
      <Tabs value={tab} onValueChange={(v) => isTab(v) && setTab(v)}>
        {/* Tabs, tools and filters stay pinned while the list scrolls (from 640px; on phones the block is too tall). */}
        <div ref={barRef} className="mt-12 bg-background sm:sticky sm:top-0 sm:z-30 sm:-mx-4 sm:mt-16 sm:px-4 sm:pt-3">
          <Toolbar
            counts={counts}
            sort={sort}
            onSort={setSort}
            q={q}
            onQ={setQ}
            searchRef={searchRef}
            onExport={onExport}
            exportDisabled={list.length === 0}
          />
          {filterCounts.length > 1 && (
            <div
              ref={filtersRef}
              role="group"
              aria-label="Filter"
              className="relative flex gap-2 pb-4 pt-5 max-sm:-mx-6 max-sm:overflow-x-auto max-sm:px-6 max-sm:[scrollbar-width:none] sm:flex-wrap"
            >
              {filterCounts.map((f) => (
                <FilterChip
                  key={f.key}
                  label={f.label}
                  count={f.count}
                  selected={f.key === filter}
                  onClick={() => setFilter(f.key)}
                />
              ))}
            </div>
          )}
        </div>
        {/* Always mounted, so screen readers also hear a search that finds nothing. */}
        <p role="status" className="sr-only">
          {status}
        </p>
        <div ref={listRef}>
          <TabPanel value={tab}>{body}</TabPanel>
        </div>
      </Tabs>
      <ScrollJump />
    </main>
  )
}
