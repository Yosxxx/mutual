// Builds sample/mutual-sample-export.zip: a fake Instagram data export (JSON format) for trying the app
// without a real export. Same accounts as the average sample in the app: 1,284 followers, 1,032 following,
// which gives 984 mutuals, 300 fans and 48 who don't follow back. Dates are relative to the day it's generated.
//
// Run: npm run sample
import { mkdir, writeFile } from 'node:fs/promises'
import JSZip from 'jszip'
import { makeSampleAnalysis } from '../src/lib/instagram/sample.ts'

const a = await makeSampleAnalysis('average')
const secs = (ms: number | undefined) => Math.floor((ms ?? Date.now()) / 1000)

// Instagram lists the newest first.
const newestFirst = (x: number | undefined, y: number | undefined) => (y ?? 0) - (x ?? 0)
a.followers.sort((x, y) => newestFirst(x.followedYouAt, y.followedYouAt))
a.following.sort((x, y) => newestFirst(x.youFollowedAt, y.youFollowedAt))

// followers_1.json: an array; the username is in string_list_data[0].value.
const followers = a.followers.map((acc) => ({
  title: '',
  media_list_data: [],
  string_list_data: [{ href: `https://www.instagram.com/${acc.username}`, value: acc.username, timestamp: secs(acc.followedYouAt) }],
}))

// following.json: newer exports put the username in `title` and leave out `value`.
const following = {
  relationships_following: a.following.map((acc) => ({
    title: acc.username,
    string_list_data: [{ href: `https://www.instagram.com/_u/${acc.username}`, timestamp: secs(acc.youFollowedAt) }],
  })),
}

const zip = new JSZip()
const dir = 'connections/followers_and_following'
zip.file(`${dir}/followers_1.json`, JSON.stringify(followers, null, 2))
zip.file(`${dir}/following.json`, JSON.stringify(following, null, 2))

const out = new URL('../sample/mutual-sample-export.zip', import.meta.url)
await mkdir(new URL('../sample/', import.meta.url), { recursive: true })
await writeFile(out, await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }))

console.log(
  `Wrote sample/mutual-sample-export.zip: ${a.followers.length} followers, ${a.following.length} following, ` +
    `${a.mutuals.length} mutuals, ${a.fans.length} fans, ${a.notBack.length} don't follow back`,
)
