import JSZip from 'jszip'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'fixtures')
await mkdir(out, { recursive: true })

const MUTUALS = 250
const FANS = 120
const NOT_BACK = 40
const name = (p, i) => `${p}_user${String(i).padStart(3, '0')}`
const T0 = 1_500_000_000 // seconds

const mutual = Array.from({ length: MUTUALS }, (_, i) => name('mutual', i))
const fans = Array.from({ length: FANS }, (_, i) => name('fan', i))
const notBack = Array.from({ length: NOT_BACK }, (_, i) => name('ghost', i))
const followerNames = [...mutual, ...fans]
const followingNames = [...mutual, ...notBack]

const ig = (u) => `https://www.instagram.com/${u}`
const followerEntry = (u, i, display = u) => ({
  title: '',
  media_list_data: [],
  string_list_data: [{ href: ig(u), value: display, timestamp: T0 + i * 86400 }],
})
const followingNew = (u, i) => ({
  title: u,
  string_list_data: [{ href: ig(`_u/${u}`), timestamp: T0 + i * 86400 + 3600 }],
})
const followingOld = (u, i) => ({
  title: '',
  string_list_data: [{ href: ig(u), value: u, timestamp: T0 + i * 86400 + 3600 }],
})

const split = (arr) => [arr.slice(0, 200), arr.slice(200)]
const json = (v) => JSON.stringify(v, null, 2)

async function save(file, zip) {
  const buf = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })
  await writeFile(path.join(out, file), buf)
  return buf
}

// export-new: connections/ prefix, top-level folder, username in title, two follower parts
{
  const z = new JSZip()
  const base = 'instagram-someone-2025-01-01-AbCdEf/connections/followers_and_following/'
  const [p1, p2] = split(followerNames)
  z.file(`${base}followers_1.json`, json(p1.map((u, i) => followerEntry(u, i))))
  z.file(`${base}followers_2.json`, json(p2.map((u, i) => followerEntry(u, 200 + i))))
  z.file(`${base}following.json`, json({ relationships_following: followingNames.map(followingNew) }))
  z.file('instagram-someone-2025-01-01-AbCdEf/connections/followers_and_following/recently_unfollowed_profiles.json', '[]')
  const buf = await save('export-new.zip', z)
  // corrupt: truncated bytes
  await writeFile(path.join(out, 'export-corrupt.zip'), buf.subarray(0, Math.floor(buf.length * 0.6)))
}

// export-old: no connections/ prefix, `value` present, mixed-case values
{
  const z = new JSZip()
  const base = 'followers_and_following/'
  const [p1, p2] = split(followerNames)
  z.file(`${base}followers_1.json`, json(p1.map((u, i) => followerEntry(u, i, i % 7 === 0 ? u.toUpperCase() : u))))
  z.file(`${base}followers_2.json`, json(p2.map((u, i) => followerEntry(u, 200 + i))))
  z.file(`${base}following.json`, json({ relationships_following: followingNames.map(followingOld) }))
  await save('export-old.zip', z)
}

// export-html
{
  const z = new JSZip()
  const base = 'your_instagram_activity/connections/followers_and_following/'
  z.file(`${base}followers_1.html`, '<html><body>followers</body></html>')
  z.file(`${base}following.html`, '<html><body>following</body></html>')
  await save('export-html.zip', z)
}

// export-missing
{
  const z = new JSZip()
  z.file('readme.txt', 'nothing here')
  z.file('ads/ads_viewed.json', '{}')
  z.file('connections/followers_and_following/blocked_profiles.json', '{}')
  await save('export-missing.zip', z)
}

await writeFile(path.join(out, 'not-a-zip.txt'), 'This is just a text file, not a zip archive.\n')
await writeFile(
  path.join(out, 'expected.json'),
  json({ mutuals: MUTUALS, fans: FANS, notBack: NOT_BACK, followers: followerNames.length, following: followingNames.length }),
)

console.log(`Fixtures written to ${out}`)
console.log(`Expected: followers=${followerNames.length} following=${followingNames.length} mutuals=${MUTUALS} fans=${FANS} notBack=${NOT_BACK}`)
