import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import assert from 'node:assert/strict'
import { parseExport } from '../src/lib/instagram/parse.ts'
import { makeSampleAnalysis } from '../src/lib/instagram/sample.ts'
import { ParseError } from '../src/lib/types.ts'
import type { ExportFileCheck, ParseErrorKind, ParseProgress } from '../src/lib/types.ts'
import {
  applyFilter, applySearch, applySort, countFilters, csvFilename, headline, listStatus, relativeTime, rowMeta, tabDate, toCsv, usefulFilters,
} from '../src/lib/results/query.ts'

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'fixtures')
const expected = JSON.parse(await readFile(path.join(dir, 'expected.json'), 'utf8')) as Record<string, number>

let failed = 0
async function check(label: string, fn: () => Promise<void> | void) {
  try {
    await fn()
    console.log(`PASS  ${label}`)
  } catch (e) {
    failed++
    console.log(`FAIL  ${label}\n      ${e instanceof Error ? e.message : String(e)}`)
  }
}

async function load(name: string, type: string): Promise<File> {
  return new File([await readFile(path.join(dir, name))], name, { type })
}

async function expectOk(name: string) {
  const progress: ParseProgress[] = []
  const a = await parseExport(await load(name, 'application/zip'), (p) => progress.push(p))
  assert.equal(a.mutuals.length, expected.mutuals, 'mutuals')
  assert.equal(a.fans.length, expected.fans, 'fans')
  assert.equal(a.notBack.length, expected.notBack, 'notBack')
  assert.equal(a.followers.length, expected.followers, 'followers')
  assert.equal(a.following.length, expected.following, 'following')
  assert.ok(a.mutuals.every((m) => m.followedYouAt && m.youFollowedAt), 'mutuals have both dates')
  assert.ok(a.notBack.every((m) => m.youFollowedAt && !m.followedYouAt), 'notBack dates')
  assert.ok(a.fans.every((m) => m.followedYouAt && !m.youFollowedAt), 'fan dates')
  assert.ok(a.notBack.every((m) => m.username === m.username.toLowerCase()), 'lowercase')
  assert.ok(a.notBack[0].youFollowedAt! > 1_000_000_000_000, 'timestamps are ms')
  assert.equal(a.notBack[0].href, `https://www.instagram.com/${a.notBack[0].username}/`)
  assert.equal(progress.at(-1)?.step, 'Comparing lists')
  assert.equal(progress.at(-1)?.ratio, 1)
  assert.ok(progress.some((p) => p.step === 'Reading followers_2.json'), 'reads part 2')
  assert.ok(progress.every((p, i) => i === 0 || p.ratio >= progress[i - 1].ratio), 'monotonic')
}

async function expectError(name: string, type: string, kind: ParseErrorKind, files: ExportFileCheck[] = []) {
  try {
    await parseExport(await load(name, type))
  } catch (e) {
    assert.ok(e instanceof ParseError, `expected ParseError, got ${String(e)}`)
    assert.equal(e.kind, kind)
    assert.deepEqual(e.files, files)
    return
  }
  assert.fail(`expected ParseError(${kind})`)
}

await check('export-new.zip (connections/, title usernames, 2 parts)', () => expectOk('export-new.zip'))
await check('export-old.zip (no connections/, value field, mixed case)', () => expectOk('export-old.zip'))
await check('export-html.zip -> html', () => expectError('export-html.zip', 'application/zip', 'html', [
  { name: 'followers_1.html', status: 'found' },
  { name: 'followers_1.json', status: 'missing' },
  { name: 'following.json', status: 'missing' },
]))
await check('export-missing.zip -> missing-files', () => expectError('export-missing.zip', 'application/zip', 'missing-files', [
  { name: 'followers_1.json', status: 'missing' },
  { name: 'following.json', status: 'missing' },
]))
await check('export-corrupt.zip -> unreadable', () => expectError('export-corrupt.zip', 'application/zip', 'unreadable'))
await check('not-a-zip.txt -> wrong-file', () => expectError('not-a-zip.txt', 'text/plain', 'wrong-file'))

await check('sample analysis counts', async () => {
  const s = await makeSampleAnalysis('average')
  assert.equal(s.followers.length, 1284)
  assert.equal(s.following.length, 1032)
  assert.equal(s.mutuals.length, 984)
  assert.equal(s.fans.length, 300)
  assert.equal(s.notBack.length, 48)
})

await check('huge sample: millions of unique accounts', async () => {
  const s = await makeSampleAnalysis('huge')
  assert.equal(s.followers.length, 2_405_200)
  assert.equal(s.following.length, 6_500)
  assert.equal(s.mutuals.length, 5_200)
  assert.equal(s.fans.length, 2_400_000)
  assert.equal(s.notBack.length, 1_300)
})

await check('query helpers', () => {
  const now = Date.UTC(2025, 5, 15)
  const day = 86_400_000
  assert.equal(relativeTime(now - 3 * 365.25 * day, now), '3 years ago')
  assert.equal(relativeTime(now - 400 * day, now), '1 year ago')
  assert.equal(relativeTime(now - 365 * day, now), '1 year ago')
  assert.equal(relativeTime(now - 729 * day, now), '1 year ago')
  assert.equal(relativeTime(now - 730 * day, now), '2 years ago')
  assert.equal(relativeTime(now - 1095.5 * day, now), '3 years ago') // agrees with the "Over 3 years ago" chip
  assert.equal(relativeTime(now - 340 * day, now), '11 months ago')
  assert.equal(relativeTime(now - 14 * day, now), '2 weeks ago')
  assert.deepEqual(headline('notBack', 48), { lead: '48 people', serif: 'don’t follow you back.' })
  assert.deepEqual(headline('notBack', 9876).lead, '9,876 people')
  assert.deepEqual(headline('notBack', 12345).lead, '12.3K people')
  assert.deepEqual(headline('notBack', 2_500_000).lead, '2.5M people')
  assert.deepEqual(headline('notBack', 1), { lead: '1 person', serif: 'doesn’t follow you back.' })
  const accs = [
    { username: 'b', href: 'x', youFollowedAt: now - 500 * day },
    { username: 'a', href: 'x' },
    { username: 'c', href: 'x', youFollowedAt: now - 10 * day },
  ]
  assert.deepEqual(applySort(accs, 'notBack', 'oldest').map((a) => a.username), ['b', 'c', 'a'])
  assert.deepEqual(applySort(accs, 'notBack', 'newest').map((a) => a.username), ['c', 'b', 'a'])
  assert.deepEqual(applySort(accs, 'notBack', 'za').map((a) => a.username), ['c', 'b', 'a'])
  // A to Z ignores dots and underscores; equal or missing dates fall back to A to Z.
  const names = ['c', '_b', 'a.z', 'ab'].map((username) => ({ username, href: 'x', youFollowedAt: now }))
  assert.deepEqual(applySort(names, 'notBack', 'az').map((a) => a.username), ['ab', 'a.z', '_b', 'c'])
  assert.deepEqual(applySort(names, 'notBack', 'za').map((a) => a.username), ['c', '_b', 'a.z', 'ab'])
  assert.deepEqual(applySort(names, 'notBack', 'oldest').map((a) => a.username), ['ab', 'a.z', '_b', 'c'])
  assert.deepEqual(applySort(names, 'notBack', 'newest').map((a) => a.username), ['ab', 'a.z', '_b', 'c'])
  assert.deepEqual(applySort(names, 'fans', 'oldest').map((a) => a.username), ['ab', 'a.z', '_b', 'c'])
  assert.deepEqual(applyFilter(accs, 'notBack', 'y1to3', now).map((a) => a.username), ['b'])
  assert.deepEqual(applyFilter(accs, 'notBack', 'last6m', now).map((a) => a.username), ['c'])
  assert.deepEqual(applyFilter(accs, 'notBack', 'm6to12', now).map((a) => a.username), [])
  assert.deepEqual(applyFilter(accs, 'notBack', 'over3y', now).map((a) => a.username), [])
  assert.deepEqual(applyFilter(accs, 'notBack', 'fastBack', now).length, 3) // not a notBack filter: ignored
  const muts = [
    { username: 'fast', href: 'x', youFollowedAt: now - 2000 * day, followedYouAt: now - 1998 * day },
    { username: 'slow', href: 'x', youFollowedAt: now - 400 * day, followedYouAt: now - 100 * day },
  ]
  assert.deepEqual(applyFilter(muts, 'mutuals', 'fastBack', now).map((a) => a.username), ['fast'])
  assert.deepEqual(applyFilter(muts, 'mutuals', 'slowBack', now).map((a) => a.username), ['slow'])
  assert.deepEqual(applyFilter(muts, 'mutuals', 'longTime', now).map((a) => a.username), ['fast'])
  // Chips that match nobody or everybody are hidden, except All and the active one.
  const counts = countFilters(accs, 'notBack', now)
  assert.deepEqual(usefulFilters(counts, 3, 'all').map((f) => f.key), ['all', 'last6m', 'y1to3'])
  assert.deepEqual(usefulFilters(counts, 3, 'over3y').map((f) => [f.key, f.count]), [['all', 3], ['last6m', 1], ['y1to3', 1], ['over3y', 0]])
  assert.deepEqual(applyFilter(muts, 'mutuals', 'youFirst', now).map((a) => a.username), ['fast', 'slow'])
  assert.deepEqual(applyFilter(muts, 'mutuals', 'theyFirst', now).length, 0)
  assert.deepEqual(applyFilter(muts, 'mutuals', 'newThisYear', now).map((a) => a.username), ['slow'])
  assert.deepEqual(applySearch(accs, ' @B ').map((a) => a.username), ['b'])
  assert.equal(rowMeta(accs[1], 'notBack', now), 'You followed')
  assert.equal(rowMeta({ username: 'm', href: 'x', followedYouAt: Date.UTC(2019, 5, 1), youFollowedAt: Date.UTC(2018, 5, 1) }, 'mutuals', now), 'Mutual · since 2019')
  assert.equal(tabDate({ username: 'm', href: 'x', followedYouAt: 5, youFollowedAt: 9 }, 'mutuals'), 9)
  assert.equal(toCsv([{ username: 'a,b', href: 'h', youFollowedAt: new Date(2020, 0, 2).getTime() }], 'notBack'), 'username,profile_url,date\r\n"a,b",h,2020-01-02\r\n')
  // CSV dates are local: just after midnight and just before it both keep their own day.
  for (const at of [new Date(2019, 0, 1, 0, 30), new Date(2019, 0, 1, 23, 30)])
    assert.match(toCsv([{ username: 'a', href: 'h', youFollowedAt: at.getTime() }], 'notBack'), /2019-01-01/)
  assert.equal(csvFilename('notBack', new Date(2026, 0, 5)), 'mutual-dont-follow-back-2026-01-05.csv')
  assert.equal(listStatus(10, 984, ''), 'Showing 10 of 984')
  assert.equal(listStatus(48, 48, ''), 'Showing all 48')
  assert.equal(listStatus(10, 31, 'ma'), 'Showing 10 of 31 matches for “ma”')
  assert.equal(listStatus(1, 1, 'ma'), '1 match for “ma”')
  assert.equal(listStatus(0, 0, 'zz'), 'No usernames match “zz”.')
  assert.equal(listStatus(0, 0, ''), '')
})

console.log(failed ? `\n${failed} FAILED` : '\nAll passed')
process.exit(failed ? 1 : 0)
