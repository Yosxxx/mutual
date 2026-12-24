import type { Account, FilterKey, SortKey, TabKey } from '../types.ts'
import { formatCompact, formatCount } from '../utils.ts'

export const PAGE_SIZE = 10
/** The most rows one press may add: drawing millions of rows at once would freeze the browser. */
export const MAX_ROWS_PER_PRESS = 1000

export const TAB_ORDER: TabKey[] = ['notBack', 'fans', 'mutuals']
export const TAB_LABELS: Record<TabKey, string> = {
  notBack: 'Don’t follow back',
  fans: 'Fans',
  mutuals: 'Mutuals',
}

export const SORT_ORDER: SortKey[] = ['oldest', 'newest', 'az', 'za']
export const SORT_LABELS: Record<SortKey, string> = {
  oldest: 'Oldest first',
  newest: 'Newest first',
  az: 'A to Z',
  za: 'Z to A',
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const WEEK = 7 * DAY
const HALF_YEAR = 182 * DAY
const MONTH = 30.4375 * DAY // the average month
const YEAR = 365 * DAY

/** The date a tab sorts and labels by. Mutuals use the later of the two follows. */
export function tabDate(account: Account, tab: TabKey): number | undefined {
  const { youFollowedAt, followedYouAt } = account
  if (tab === 'notBack') return youFollowedAt
  if (tab === 'fans') return followedYouAt
  if (youFollowedAt === undefined) return followedYouAt
  if (followedYouAt === undefined) return youFollowedAt
  return Math.max(youFollowedAt, followedYouAt)
}

/* ---------- Filters ---------- */

// Filters only use what the export has: usernames and the two follow dates. An account without the date matches none.
interface Filter {
  key: FilterKey
  label: string
  matches: (account: Account, now: number) => boolean
}

const ALL: Filter = { key: 'all', label: 'All', matches: () => true }

/** Filters by how long ago the tab's follow happened. */
function ageFilters(tab: TabKey): Filter[] {
  const agedBetween = (min: number, max: number) => (account: Account, now: number) => {
    const date = tabDate(account, tab)
    if (date === undefined) return false
    const age = now - date
    return age > min && age <= max
  }

  return [
    { key: 'last6m', label: 'Last 6 months', matches: agedBetween(-Infinity, HALF_YEAR) },
    { key: 'm6to12', label: '6–12 months ago', matches: agedBetween(HALF_YEAR, YEAR) },
    { key: 'y1to3', label: '1–3 years ago', matches: agedBetween(YEAR, 3 * YEAR) },
    { key: 'over3y', label: 'Over 3 years ago', matches: agedBetween(3 * YEAR, Infinity) },
  ]
}

/** Time from your follow to theirs: positive when you followed first. Undefined unless both dates are known. */
function followGap({ youFollowedAt, followedYouAt }: Account): number | undefined {
  if (youFollowedAt === undefined || followedYouAt === undefined) return undefined
  return followedYouAt - youFollowedAt
}

/** A filter on the gap between the two follows. */
const byGap = (test: (gap: number) => boolean) => (account: Account) => {
  const gap = followGap(account)
  return gap !== undefined && test(gap)
}

/** A filter on the date an account became a mutual. */
const byMutualDate = (test: (date: number, now: number) => boolean) => (account: Account, now: number) => {
  const date = tabDate(account, 'mutuals')
  return date !== undefined && test(date, now)
}

const isSameYear = (a: number, b: number) => new Date(a).getFullYear() === new Date(b).getFullYear()

const FILTERS: Record<TabKey, Filter[]> = {
  notBack: [ALL, ...ageFilters('notBack')],
  fans: [ALL, ...ageFilters('fans')],
  mutuals: [
    ALL,
    { key: 'youFirst', label: 'You followed first', matches: byGap((gap) => gap > 0) },
    { key: 'theyFirst', label: 'They followed first', matches: byGap((gap) => gap < 0) },
    { key: 'fastBack', label: 'Followed back within a week', matches: byGap((gap) => Math.abs(gap) <= WEEK) },
    { key: 'slowBack', label: 'Took a while', matches: byGap((gap) => Math.abs(gap) > WEEK) },
    { key: 'longTime', label: 'Mutual 5+ years', matches: byMutualDate((date, now) => now - date > 5 * YEAR) },
    { key: 'newThisYear', label: 'New this year', matches: byMutualDate(isSameYear) },
  ],
}

/** The tab's filter with this key, or undefined when the tab doesn't have it. */
export function findFilter(tab: TabKey, key: string | null): Filter | undefined {
  return FILTERS[tab].find((filter) => filter.key === key)
}

export function applyFilter(list: Account[], tab: TabKey, key: FilterKey, now = Date.now()): Account[] {
  const filter = findFilter(tab, key)
  if (!filter || filter === ALL) return list
  return list.filter((account) => filter.matches(account, now))
}

export interface FilterCount {
  key: FilterKey
  label: string
  count: number
}

export function countFilters(list: Account[], tab: TabKey, now = Date.now()): FilterCount[] {
  return FILTERS[tab].map(({ key, label }) => ({ key, label, count: applyFilter(list, tab, key, now).length }))
}

/** Leaves out the filters that match nobody or everybody, except All and the active one. */
export function usefulFilters(counts: FilterCount[], total: number, active: FilterKey): FilterCount[] {
  return counts.filter(({ key, count }) => {
    const changesTheList = count > 0 && count < total
    return key === 'all' || key === active || changesTheList
  })
}

/* ---------- Search and sort ---------- */

export function cleanSearch(text: string): string {
  return text.trim().replace(/^@/, '').trim().toLowerCase()
}

export function applySearch(list: Account[], text: string): Account[] {
  const search = cleanSearch(text)
  if (!search) return list
  return list.filter((account) => account.username.includes(search))
}

function compareText(a: string, b: string): number {
  if (a < b) return -1
  return a > b ? 1 : 0
}

const withoutPunctuation = (username: string) => username.replace(/[._]/g, '')

/** A to Z, ignoring dots and underscores. When that makes two names equal, the full name decides. */
function sortByName(list: Account[]): Account[] {
  // The names are prepared once up front, which keeps this fast for accounts with millions of followers.
  return list
    .map((account) => ({ account, name: withoutPunctuation(account.username) }))
    .sort((a, b) => compareText(a.name, b.name) || compareText(a.account.username, b.account.username))
    .map(({ account }) => account)
}

/** Accounts without a date go last; the same date falls back to A to Z. */
function sortByDate(list: Account[], tab: TabKey, order: 'oldest' | 'newest'): Account[] {
  return list.toSorted((a, b) => {
    const dateA = tabDate(a, tab)
    const dateB = tabDate(b, tab)
    if (dateA === dateB) {
      return (
        compareText(withoutPunctuation(a.username), withoutPunctuation(b.username)) ||
        compareText(a.username, b.username)
      )
    }
    if (dateA === undefined) return 1
    if (dateB === undefined) return -1
    return order === 'oldest' ? dateA - dateB : dateB - dateA
  })
}

/** Returns a sorted copy. */
export function applySort(list: Account[], tab: TabKey, sort: SortKey): Account[] {
  switch (sort) {
    case 'az':
      return sortByName(list)
    case 'za':
      return sortByName(list).reverse()
    case 'oldest':
    case 'newest':
      return sortByDate(list, tab, sort)
  }
}

/* ---------- Text ---------- */

export function relativeTime(date: number, now: number): string {
  const age = Math.max(0, now - date)
  const ago = (count: number, unit: string) => `${count} ${unit}${count === 1 ? '' : 's'} ago`

  if (age < MINUTE) return 'just now'
  if (age < HOUR) return ago(Math.floor(age / MINUTE), 'minute')
  if (age < DAY) return ago(Math.floor(age / HOUR), 'hour')
  if (age < WEEK) return ago(Math.floor(age / DAY), 'day')
  if (age < 30 * DAY) return ago(Math.floor(age / WEEK), 'week')
  if (age < YEAR) return ago(Math.max(1, Math.floor(age / MONTH)), 'month') // 30 days is just under a month
  return ago(Math.floor(age / YEAR), 'year')
}

/** The line under a username: "You followed · 3 years ago". */
export function rowMeta(account: Account, tab: TabKey, now: number): string {
  const date = tabDate(account, tab)
  if (tab === 'mutuals') {
    return date === undefined ? 'Mutual' : `Mutual · since ${new Date(date).getFullYear()}`
  }
  const action = tab === 'notBack' ? 'You followed' : 'Followed you'
  return date === undefined ? action : `${action} · ${relativeTime(date, now)}`
}

const HEADLINES: Record<TabKey, { one: string; many: string }> = {
  notBack: { one: 'doesn’t follow you back.', many: 'don’t follow you back.' },
  fans: { one: 'you don’t follow back.', many: 'you don’t follow back.' },
  mutuals: { one: 'follows you back.', many: 'follow you back.' },
}

/** The two headline lines: "48 people" and "don't follow you back." */
export function headline(tab: TabKey, count: number): { lead: string; serif: string } {
  if (count === 1) return { lead: '1 person', serif: HEADLINES[tab].one }
  return { lead: `${formatCompact(count)} people`, serif: HEADLINES[tab].many }
}

/** The line under the list, also announced to screen readers. `search` is the search text, if any. */
export function listStatus(shown: number, total: number, search: string): string {
  const showingAll = shown >= total

  if (search) {
    if (total === 0) return `No usernames match “${search}”.`
    const matches = `${formatCount(total)} ${total === 1 ? 'match' : 'matches'} for “${search}”`
    return showingAll ? matches : `Showing ${formatCount(shown)} of ${matches}`
  }

  if (total === 0) return ''
  return showingAll ? `Showing all ${formatCount(total)}` : `Showing ${formatCount(shown)} of ${formatCount(total)}`
}

/* ---------- CSV ---------- */

const CSV_NAMES: Record<TabKey, string> = { notBack: 'dont-follow-back', fans: 'fans', mutuals: 'mutuals' }

/** YYYY-MM-DD in the user's own time zone, so the export agrees with the dates on screen. */
function localDateStamp(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function csvCell(value: string): string {
  const needsQuotes = /[",\r\n]/.test(value)
  return needsQuotes ? `"${value.replace(/"/g, '""')}"` : value
}

export function toCsv(list: Account[], tab: TabKey): string {
  const rows = list.map((account) => {
    const date = tabDate(account, tab)
    return [account.username, account.href, date === undefined ? '' : localDateStamp(new Date(date))]
  })
  return [['username', 'profile_url', 'date'], ...rows].map((row) => row.map(csvCell).join(',') + '\r\n').join('')
}

export function csvFilename(tab: TabKey, date: Date): string {
  return `mutual-${CSV_NAMES[tab]}-${localDateStamp(date)}.csv`
}

/** Starts a browser download and returns the file name. */
export function downloadCsv(list: Account[], tab: TabKey): string {
  const filename = csvFilename(tab, new Date())
  const url = URL.createObjectURL(new Blob([toCsv(list, tab)], { type: 'text/csv;charset=utf-8' }))

  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()

  // Give the browser a moment to start the download before the file is released.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return filename
}
