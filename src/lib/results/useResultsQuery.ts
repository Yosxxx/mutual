import { useState } from 'react'
import { useLocation, useNavigationType, useSearchParams } from 'react-router'
import type { FilterKey, SortKey, TabKey } from '../types.ts'
import { SORT_ORDER, TAB_ORDER, findFilter } from './query.ts'

const DEFAULTS = { tab: 'notBack', sort: 'oldest', filter: 'all', q: '' } as const

type ParamName = keyof typeof DEFAULTS

/** Results state kept in the URL: ?tab=fans&sort=az&filter=last6m&q=ar. Defaults are left out. */
export function useResultsQuery() {
  const [params, setParams] = useSearchParams()

  const tab = TAB_ORDER.find((key) => key === params.get('tab')) ?? DEFAULTS.tab
  const sort = SORT_ORDER.find((key) => key === params.get('sort')) ?? DEFAULTS.sort
  const filter = findFilter(tab, params.get('filter'))?.key ?? DEFAULTS.filter
  const [q, setSearchText] = useSearchText(params.get('q') ?? DEFAULTS.q)

  const updateUrl = (changes: Partial<Record<ParamName, string>>, options?: { replace: boolean }) => {
    // Read the address itself: `params` lags a moment behind it, so quick changes in a row would undo each other.
    const current = window.location.search
    const next = new URLSearchParams(current)
    for (const [name, value] of Object.entries(changes)) {
      if (value === DEFAULTS[name as ParamName]) next.delete(name)
      else next.set(name, value)
    }
    // Pressing the active tab, sort or filter again must not add a step to the browser history.
    const isChanged = next.toString() !== new URLSearchParams(current).toString()
    if (isChanged) setParams(next, options)
  }

  return {
    tab,
    sort,
    filter,
    q,
    // Each tab has its own filters, so changing tab resets the filter.
    setTab: (value: TabKey) => updateUrl({ tab: value, filter: DEFAULTS.filter }),
    setSort: (value: SortKey) => updateUrl({ sort: value }),
    setFilter: (value: FilterKey) => updateUrl({ filter: value }),
    setQ: (value: string) => {
      setSearchText(value)
      updateUrl({ q: value }, { replace: true })
    },
  }
}

/**
 * The search field needs its own state: the router applies URL changes a moment later, which would move the caret
 * mid-word. The URL only writes back on back/forward, once per navigation.
 */
function useSearchText(textInUrl: string) {
  const [text, setText] = useState(textInUrl)
  const { key: locationKey } = useLocation()
  const navigationType = useNavigationType()
  const [seenLocationKey, setSeenLocationKey] = useState(locationKey)

  if (locationKey !== seenLocationKey) {
    setSeenLocationKey(locationKey)
    if (navigationType === 'POP') setText(textInUrl)
  }

  return [text, setText] as const
}
