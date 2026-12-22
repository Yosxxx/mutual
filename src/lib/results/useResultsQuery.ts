import { useCallback, useState } from 'react'
import { useLocation, useNavigationType, useSearchParams } from 'react-router'
import type { FilterKey, SortKey, TabKey } from '../types.ts'
import { SORT_ORDER, TAB_ORDER, filtersFor } from './query.ts'

export const DEFAULT_TAB: TabKey = 'notBack'
export const DEFAULT_SORT: SortKey = 'oldest'

export interface ResultsQuery {
  tab: TabKey
  sort: SortKey
  filter: FilterKey
  q: string
  setTab: (tab: TabKey) => void
  setSort: (sort: SortKey) => void
  setFilter: (filter: FilterKey) => void
  setQ: (q: string) => void
}

function readTab(p: URLSearchParams): TabKey {
  const v = p.get('tab')
  return TAB_ORDER.find((t) => t === v) ?? DEFAULT_TAB
}

/** URL-backed Results state: ?tab=fans&sort=az&filter=last6m&q=ar. Defaults are omitted from the URL. */
export function useResultsQuery(): ResultsQuery {
  const [params, setParams] = useSearchParams()
  const tab = readTab(params)
  const sort = SORT_ORDER.find((s) => s === params.get('sort')) ?? DEFAULT_SORT
  const filter = filtersFor(tab).find((f) => f.key === params.get('filter'))?.key ?? 'all'

  // The field needs its own state: the router applies URL changes a moment later, which would move the caret mid-word.
  // The URL only writes back on back/forward, once per navigation.
  const urlQ = params.get('q') ?? ''
  const [q, setText] = useState(urlQ)
  const { key } = useLocation()
  const navigation = useNavigationType()
  const [seenKey, setSeenKey] = useState(key)
  if (key !== seenKey) {
    setSeenKey(key)
    if (navigation === 'POP') setText(urlQ)
  }

  const update = useCallback(
    (mutate: (next: URLSearchParams) => void, replace: boolean) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          mutate(next)
          return next
        },
        { replace },
      )
    },
    [setParams],
  )

  const setTab = useCallback(
    (t: TabKey) =>
      update((n) => {
        if (t === DEFAULT_TAB) n.delete('tab')
        else n.set('tab', t)
        n.delete('filter')
      }, false),
    [update],
  )
  const setSort = useCallback(
    (s: SortKey) =>
      update((n) => {
        if (s === DEFAULT_SORT) n.delete('sort')
        else n.set('sort', s)
      }, false),
    [update],
  )
  const setFilter = useCallback(
    (f: FilterKey) =>
      update((n) => {
        if (f === 'all') n.delete('filter')
        else n.set('filter', f)
      }, false),
    [update],
  )
  const setQ = useCallback(
    (value: string) => {
      setText(value)
      update((n) => {
        if (value === '') n.delete('q')
        else n.set('q', value)
      }, true)
    },
    [update],
  )

  return { tab, sort, filter, q, setTab, setSort, setFilter, setQ }
}
