import type JSZip from 'jszip'
import { ParseError } from '../types.ts'
import type { Account, Analysis, ParseProgress } from '../types.ts'
import { analyze } from './analyze.ts'
import { profileUrl } from './links.ts'
import { yieldToBrowser } from './yieldToBrowser.ts'

// Matched against the end of a lowercase path: the zip may have a top-level folder, and older exports omit connections/.
const FOLLOWERS_JSON = /(?:^|\/)followers_and_following\/followers_(\d+)\.json$/
const FOLLOWING_JSON = /(?:^|\/)followers_and_following\/following\.json$/
const LIST_HTML = /(?:^|\/)followers_and_following\/(?:followers_\d+|following)\.html$/

type ListKind = 'followers' | 'following'

interface ListFile {
  kind: ListKind
  /** Path inside the zip. */
  path: string
  /** File name shown in the progress line. */
  name: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

const asString = (value: unknown): string => (typeof value === 'string' ? value : '')

function looksLikeZip(file: File): boolean {
  return /\.zip$/i.test(file.name) || /zip/i.test(file.type)
}

/** Last part of a profile link: "https://www.instagram.com/_u/maya" -> "maya". */
function usernameFromHref(href: string): string {
  const path = href.split(/[?#]/)[0].replace(/^[a-z]+:\/\/[^/]+/i, '')
  const last = path.split('/').filter(Boolean).at(-1) ?? ''
  return last === '_u' ? '' : last
}

function cleanUsername(name: string): string {
  return name.trim().replace(/^@/, '').toLowerCase()
}

/** Instagram's dates are in seconds. */
function toMilliseconds(seconds: unknown): number | undefined {
  const valid = typeof seconds === 'number' && Number.isFinite(seconds) && seconds > 0
  return valid ? Math.round(seconds * 1000) : undefined
}

/** Reads one `{ title, string_list_data: [{ href, value, timestamp }] }` entry. Null when it has no username. */
function readEntry(entry: unknown, kind: ListKind): Account | null {
  if (!isRecord(entry)) throw new ParseError('unreadable')

  const firstItem: unknown = Array.isArray(entry.string_list_data) ? entry.string_list_data[0] : undefined
  const item = isRecord(firstItem) ? firstItem : {}

  const title = asString(entry.title)
  const value = asString(item.value)
  const fromHref = usernameFromHref(asString(item.href))
  // Newer following.json files put the username in `title` and leave out `value`.
  const username = cleanUsername(kind === 'following' ? value || title || fromHref : value || fromHref || title)
  if (!username) return null

  const account: Account = { username, href: profileUrl(username) }
  const date = toMilliseconds(item.timestamp)
  if (date !== undefined) {
    if (kind === 'followers') account.followedYouAt = date
    else account.youFollowedAt = date
  }
  return account
}

/** The entries of a list file: a plain array, or an array under `relationships_<kind>`. */
function entriesOf(json: unknown, kind: ListKind): unknown[] {
  if (Array.isArray(json)) return json

  const nested = isRecord(json) ? json[`relationships_${kind}`] : undefined
  if (Array.isArray(nested)) return nested

  throw new ParseError('unreadable')
}

async function readAccounts(zip: JSZip, { path, kind }: ListFile): Promise<Account[]> {
  let json: unknown
  try {
    const text = (await zip.file(path)?.async('string')) ?? ''
    const withoutByteOrderMark = text.replace(/^\uFEFF/, '')
    json = JSON.parse(withoutByteOrderMark)
  } catch {
    throw new ParseError('unreadable')
  }

  return entriesOf(json, kind)
    .map((entry) => readEntry(entry, kind))
    .filter((account) => account !== null)
}

async function openZip(file: File): Promise<JSZip> {
  const { default: JSZipLib } = await import('jszip')
  try {
    return await JSZipLib.loadAsync(await file.arrayBuffer())
  } catch {
    throw new ParseError(looksLikeZip(file) ? 'unreadable' : 'wrong-file')
  }
}

/** Finds the follower and following lists in the zip, or throws saying which one is missing. */
function findListFiles(zip: JSZip): ListFile[] {
  const followers: (ListFile & { part: number })[] = []
  let following: ListFile | null = null
  const htmlNames: string[] = []

  for (const [path, entry] of Object.entries(zip.files)) {
    if (entry.dir) continue

    const normalPath = path.replace(/\\/g, '/')
    const lowerPath = normalPath.toLowerCase()
    const name = normalPath.split('/').at(-1) ?? normalPath
    const followersMatch = FOLLOWERS_JSON.exec(lowerPath)

    if (followersMatch) {
      followers.push({ kind: 'followers', path, name, part: Number(followersMatch[1]) })
    } else if (FOLLOWING_JSON.test(lowerPath)) {
      following = { kind: 'following', path, name }
    } else if (LIST_HTML.test(lowerPath)) {
      htmlNames.push(name)
    }
  }

  if (followers.length > 0 && following) {
    followers.sort((a, b) => a.part - b.part)
    return [...followers, following]
  }

  const missingLists = [
    { name: 'followers_1.json', status: followers.length > 0 ? 'found' : 'missing' },
    { name: 'following.json', status: following ? 'found' : 'missing' },
  ] as const

  const isHtmlExport = followers.length === 0 && !following && htmlNames.length > 0
  if (isHtmlExport) {
    htmlNames.sort((a, b) => a.localeCompare(b))
    throw new ParseError('html', [{ name: htmlNames[0], status: 'found' }, ...missingLists])
  }
  throw new ParseError('missing-files', [...missingLists])
}

/** Reads an Instagram data export (.zip) entirely in the browser and compares the two lists. */
export async function parseExport(file: File, onProgress: (progress: ParseProgress) => void): Promise<Analysis> {
  const zip = await openZip(file)
  const listFiles = findListFiles(zip)
  const accounts: Record<ListKind, Account[]> = { followers: [], following: [] }

  for (const [index, listFile] of listFiles.entries()) {
    onProgress({ ratio: index / listFiles.length, step: `Reading ${listFile.name}` })
    await yieldToBrowser()
    for (const account of await readAccounts(zip, listFile)) accounts[listFile.kind].push(account)
  }

  onProgress({ ratio: 1, step: 'Comparing lists' })
  await yieldToBrowser()
  return analyze(accounts.followers, accounts.following)
}
