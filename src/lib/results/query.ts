import type { Account, Analysis, FilterKey, SortKey, TabKey } from '../types.ts'
import { formatCompact, formatCount } from '../utils.ts'

export const PAGE_SIZE = 10

export const TAB_LABELS: Record<TabKey, string> = {
  notBack: 'Don’t follow back',
  fans: 'Fans',
  mutuals: 'Mutuals',
}

export const SORT_LABELS: Record<SortKey, string> = {
  oldest: 'Oldest first',
  newest: 'Newest first',
  az: 'A to Z',
  za: 'Z to A',
}

export const TAB_ORDER: TabKey[] = ['notBack', 'fans', 'mutuals']
export const SORT_ORDER: SortKey[] = ['oldest', 'newest', 'az', 'za']

const DAY = 86_400_000
const YEAR = 365 * DAY

type FilterTest = (acc: Account, now: number) => boolean
interface FilterDef {
  key: FilterKey
  label: string
  test: FilterTest
}

const ago = (ms: number | undefined, now: number) => (ms === undefined ? undefined : now - ms)
const sameYear = (ms: number | undefined, now: number) =>
  ms !== undefined && new Date(ms).getFullYear() === new Date(now).getFullYear()
const both = (acc: Account) => acc.youFollowedAt !== undefined && acc.followedYouAt !== undefined
const all: FilterDef = { key: 'all', label: 'All', test: () => true }

// Filters only use what the export has: usernames and the two follow dates.
const MONTH6 = 182 * DAY

// Age buckets by one of the two follow dates; accounts without that date match none of them.
const ageBuckets = (date: (a: Account) => number | undefined): FilterDef[] => {
  const within = (lo: number, hi: number): FilterTest => (a, now) => {
    const d = ago(date(a), now)
    return d !== undefined && d > lo && d <= hi
  }
  return [
    { key: 'last6m', label: 'Last 6 months', test: within(-Infinity, MONTH6) },
    { key: 'm6to12', label: '6–12 months ago', test: within(MONTH6, YEAR) },
    { key: 'y1to3', label: '1–3 years ago', test: within(YEAR, 3 * YEAR) },
    { key: 'over3y', label: 'Over 3 years ago', test: within(3 * YEAR, Infinity) },
  ]
}

const gap = (a: Account) => (both(a) ? Math.abs(a.youFollowedAt! - a.followedYouAt!) : undefined)

const FILTERS: Record<TabKey, FilterDef[]> = {
  notBack: [all, ...ageBuckets((a) => a.youFollowedAt)],
  fans: [all, ...ageBuckets((a) => a.followedYouAt)],
  mutuals: [
    all,
    { key: 'youFirst', label: 'You followed first', test: (a) => both(a) && a.youFollowedAt! < a.followedYouAt! },
    { key: 'theyFirst', label: 'They followed first', test: (a) => both(a) && a.followedYouAt! < a.youFollowedAt! },
    { key: 'fastBack', label: 'Followed back within a week', test: (a) => (gap(a) ?? Infinity) <= 7 * DAY },
    { key: 'slowBack', label: 'Took a while', test: (a) => (gap(a) ?? -1) > 7 * DAY },
    { key: 'longTime', label: 'Mutual 5+ years', test: (a, now) => (ago(tabDate(a, 'mutuals'), now) ?? -1) > 5 * YEAR },
    { key: 'newThisYear', label: 'New this year', test: (a, now) => sameYear(tabDate(a, 'mutuals'), now) },
  ],
}

export function tabAccounts(a: Analysis, tab: TabKey): Account[] {
  return a[tab]
}

/** The date a tab sorts/labels by. Mutuals use the later of the two dates. */
export function tabDate(acc: Account, tab: TabKey): number | undefined {
  if (tab === 'notBack') return acc.youFollowedAt
  if (tab === 'fans') return acc.followedYouAt
  const { followedYouAt: a, youFollowedAt: b } = acc
  if (a === undefined) return b
  if (b === undefined) return a
  return Math.max(a, b)
}

export function filtersFor(tab: TabKey): { key: FilterKey; label: string }[] {
  return FILTERS[tab].map(({ key, label }) => ({ key, label }))
}

export function applyFilter(
  list: Account[],
  tab: TabKey,
  filter: FilterKey,
  now: number = Date.now(),
): Account[] {
  const def = FILTERS[tab].find((f) => f.key === filter)
  if (!def || def.key === 'all') return list
  return list.filter((acc) => def.test(acc, now))
}

// Names compare without dots and underscores; the plain name settles exact ties so the order is stable.
const collator = new Intl.Collator('en', { ignorePunctuation: true })
const byName = (a: Account, b: Account) =>
  collator.compare(a.username, b.username) || (a.username < b.username ? -1 : a.username > b.username ? 1 : 0)

/** Sorts a copy. Accounts with the same date, or none, fall back to A to Z. */
export function applySort(list: Account[], tab: TabKey, sort: SortKey): Account[] {
  const out = [...list]
  if (sort === 'az') return out.sort(byName)
  if (sort === 'za') return out.sort((a, b) => byName(b, a))
  const dir = sort === 'oldest' ? 1 : -1
  return out.sort((a, b) => {
    const da = tabDate(a, tab)
    const db = tabDate(b, tab)
    if (da === undefined && db === undefined) return byName(a, b)
    if (da === undefined) return 1
    if (db === undefined) return -1
    return (da - db) * dir || byName(a, b)
  })
}

export function normaliseQuery(q: string): string {
  return q.trim().replace(/^@/, '').trim().toLowerCase()
}

export function applySearch(list: Account[], q: string): Account[] {
  const needle = normaliseQuery(q)
  if (!needle) return list
  return list.filter((acc) => acc.username.includes(needle))
}

const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'} ago`

export function relativeTime(ms: number, now: number): string {
  const diff = Math.max(0, now - ms)
  const days = diff / DAY
  if (diff < 60_000) return 'just now'
  if (diff < 3_600_000) return plural(Math.floor(diff / 60_000), 'minute')
  if (days < 1) return plural(Math.floor(diff / 3_600_000), 'hour')
  if (days < 7) return plural(Math.floor(days), 'day')
  if (days < 30) return plural(Math.floor(days / 7), 'week')
  if (days < 365) return plural(Math.min(11, Math.max(1, Math.floor(days / 30.4375))), 'month')
  return plural(Math.floor(days / 365), 'year')
}

export function rowMeta(acc: Account, tab: TabKey, now: number = Date.now()): string {
  const date = tabDate(acc, tab)
  if (tab === 'mutuals') {
    return date === undefined ? 'Mutual' : `Mutual · since ${new Date(date).getFullYear()}`
  }
  const lead = tab === 'notBack' ? 'You followed' : 'Followed you'
  return date === undefined ? lead : `${lead} · ${relativeTime(date, now)}`
}

export function headline(tab: TabKey, count: number): { lead: string; serif: string } {
  const one = count === 1
  const lead = `${formatCompact(count)} ${one ? 'person' : 'people'}`
  const serif =
    tab === 'notBack'
      ? one
        ? 'doesn’t follow you back.'
        : 'don’t follow you back.'
      : tab === 'fans'
        ? 'you don’t follow back.'
        : one
          ? 'follows you back.'
          : 'follow you back.'
  return { lead, serif }
}

/** `shown` rows visible out of `total`: "Show 10 more", or "Show 3 more" near the end. */
export function loadMoreLabel(shown: number, total: number): string {
  const left = Math.max(0, total - shown)
  return `Show ${Math.min(PAGE_SIZE, left)} more`
}

/** The line under the list, also announced to screen readers. `query` is the search text, if any. */
export function listStatus(shown: number, total: number, query: string): string {
  if (query) {
    if (total === 0) return `No usernames match “${query}”.`
    const matches = `${formatCount(total)} ${total === 1 ? 'match' : 'matches'} for “${query}”`
    return shown < total ? `Showing ${formatCount(shown)} of ${matches}` : matches
  }
  if (total === 0) return ''
  return shown < total ? `Showing ${formatCount(shown)} of ${formatCount(total)}` : `Showing all ${formatCount(total)}`
}

/** YYYY-MM-DD in the user's own time zone, so the export agrees with the dates on screen. */
function localDateStamp(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function csvCell(v: string): string {
  return /[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v
}

export function toCsv(list: Account[], tab: TabKey): string {
  const lines = ['username,profile_url,date']
  for (const acc of list) {
    const d = tabDate(acc, tab)
    lines.push([acc.username, acc.href, d === undefined ? '' : localDateStamp(new Date(d))].map(csvCell).join(','))
  }
  return lines.join('\r\n') + '\r\n'
}

const CSV_NAMES: Record<TabKey, string> = { notBack: 'dont-follow-back', fans: 'fans', mutuals: 'mutuals' }

export const csvFilename = (tab: TabKey, date: Date) => `mutual-${CSV_NAMES[tab]}-${localDateStamp(date)}.csv`

/** Triggers a browser download and returns the file name. */
export function downloadCsv(list: Account[], tab: TabKey): string {
  const filename = csvFilename(tab, new Date())
  const blob = new Blob([toCsv(list, tab)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return filename
}
