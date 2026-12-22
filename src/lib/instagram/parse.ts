import type JSZip from 'jszip'
import { ParseError } from '../types.ts'
import type { Account, Analysis, ParseProgress } from '../types.ts'
import { analyze } from './analyze.ts'
import { profileUrl } from './links.ts'

const FOLLOWERS_JSON = /(?:^|\/)followers_and_following\/followers_(\d+)\.json$/
const FOLLOWING_JSON = /(?:^|\/)followers_and_following\/following\.json$/
const HTML_FILE = /(?:^|\/)followers_and_following\/(?:followers_\d+|following)\.html$/

type Json = unknown

function isRecord(v: Json): v is Record<string, Json> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

function looksLikeZip(file: File): boolean {
  return /\.zip$/i.test(file.name) || /zip/i.test(file.type)
}

function usernameFromHref(href: string): string {
  const path = href.split(/[?#]/)[0].replace(/^[a-z]+:\/\/[^/]+/i, '')
  const parts = path.split('/').filter(Boolean)
  const last = parts[parts.length - 1] ?? ''
  return last === '_u' ? '' : last
}

function normalise(name: string): string {
  return name.trim().replace(/^@/, '').toLowerCase()
}

function toMs(ts: Json): number | undefined {
  return typeof ts === 'number' && Number.isFinite(ts) && ts > 0 ? Math.round(ts * 1000) : undefined
}

/** Pull one Account out of an Instagram `{ title, string_list_data }` entry. */
function readEntry(entry: Json, kind: 'followers' | 'following'): Account | null {
  if (!isRecord(entry)) throw new ParseError('unreadable', 'Unexpected entry shape')
  const title = typeof entry.title === 'string' ? entry.title : ''
  const data = entry.string_list_data
  const first: Json = Array.isArray(data) ? data[0] : undefined
  const item = isRecord(first) ? first : {}
  const value = typeof item.value === 'string' ? item.value : ''
  const href = typeof item.href === 'string' ? item.href : ''
  const fromHref = href ? usernameFromHref(href) : ''
  const raw = kind === 'following' ? value || title || fromHref : value || fromHref || title
  const username = normalise(raw)
  if (!username) return null
  const ts = toMs(item.timestamp)
  const account: Account = { username, href: profileUrl(username) }
  if (ts !== undefined) {
    if (kind === 'followers') account.followedYouAt = ts
    else account.youFollowedAt = ts
  }
  return account
}

function listFrom(json: Json, kind: 'followers' | 'following'): Json[] {
  if (kind === 'followers') {
    if (Array.isArray(json)) return json
    if (isRecord(json) && Array.isArray(json.relationships_followers)) return json.relationships_followers
  } else if (isRecord(json) && Array.isArray(json.relationships_following)) {
    return json.relationships_following
  } else if (Array.isArray(json)) {
    return json
  }
  throw new ParseError('unreadable', 'Unexpected JSON shape')
}

async function readJson(zip: JSZip, path: string): Promise<Json> {
  const entry = zip.file(path)
  if (!entry) throw new ParseError('unreadable', `Missing entry ${path}`)
  let text: string
  try {
    text = await entry.async('string')
  } catch {
    throw new ParseError('unreadable', `Could not read ${path}`)
  }
  try {
    return JSON.parse(text.replace(/^﻿/, '')) as Json
  } catch {
    throw new ParseError('unreadable', `${path} is not valid JSON`)
  }
}

function accountsFrom(json: Json, kind: 'followers' | 'following'): Account[] {
  const out: Account[] = []
  for (const entry of listFrom(json, kind)) {
    const acc = readEntry(entry, kind)
    if (acc) out.push(acc)
  }
  return out
}

/** Read an Instagram data-export .zip entirely in the browser and compare the lists. */
export async function parseExport(
  file: File,
  onProgress?: (p: ParseProgress) => void,
): Promise<Analysis> {
  const { default: JSZipLib } = await import('jszip')
  let zip: JSZip
  try {
    zip = await JSZipLib.loadAsync(await file.arrayBuffer())
  } catch {
    throw looksLikeZip(file)
      ? new ParseError('unreadable', 'The zip could not be opened')
      : new ParseError('wrong-file', 'Not a zip file')
  }

  const followerParts: { n: number; path: string; name: string }[] = []
  let followingPath: string | null = null
  let sawHtml = false
  const htmlNames: string[] = []
  for (const path of Object.keys(zip.files)) {
    if (zip.files[path].dir) continue
    const norm = path.replace(/\\/g, '/').toLowerCase()
    const name = path.replace(/\\/g, '/').split('/').pop() ?? path
    const fm = FOLLOWERS_JSON.exec(norm)
    if (fm) followerParts.push({ n: Number(fm[1]), path, name })
    else if (FOLLOWING_JSON.test(norm)) followingPath = path
    else if (HTML_FILE.test(norm)) {
      sawHtml = true
      htmlNames.push(name)
    }
  }
  followerParts.sort((a, b) => a.n - b.n)

  if (followerParts.length === 0 && followingPath === null) {
    if (sawHtml) {
      htmlNames.sort((a, b) => a.localeCompare(b))
      throw new ParseError('html', undefined, [
        { name: htmlNames[0], status: 'found' },
        { name: 'followers_1.json', status: 'missing' },
        { name: 'following.json', status: 'missing' },
      ])
    }
    throw new ParseError('missing-files', undefined, [
      { name: 'followers_1.json', status: 'missing' },
      { name: 'following.json', status: 'missing' },
    ])
  }
  if (followerParts.length === 0 || followingPath === null) {
    throw new ParseError('missing-files', 'Followers or following list is missing', [
      { name: 'followers_1.json', status: followerParts.length ? 'found' : 'missing' },
      { name: 'following.json', status: followingPath ? 'found' : 'missing' },
    ])
  }

  const jobs = [
    ...followerParts.map((p) => ({ ...p, kind: 'followers' as const })),
    { n: 0, path: followingPath, name: followingPath.replace(/\\/g, '/').split('/').pop() ?? 'following.json', kind: 'following' as const },
  ]
  const followers: Account[] = []
  const following: Account[] = []

  for (let i = 0; i < jobs.length; i++) {
    const job = jobs[i]
    onProgress?.({ ratio: i / jobs.length, step: `Reading ${job.name}` })
    await tick()
    const accounts = accountsFrom(await readJson(zip, job.path), job.kind)
    const target = job.kind === 'followers' ? followers : following
    for (const a of accounts) target.push(a)
  }

  onProgress?.({ ratio: 1, step: 'Comparing lists' })
  await tick()
  return analyze(followers, following, file.name)
}
