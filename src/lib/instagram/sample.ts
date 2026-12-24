import type { Account, Analysis, ParseProgress } from '../types.ts'
import { analyze } from './analyze.ts'
import { profileUrl } from './links.ts'
import { yieldToBrowser } from './yieldToBrowser.ts'

/** How many made-up accounts of each kind. Following stays under Instagram's limit of 7,500. */
const SAMPLE_SIZES = {
  average: { mutuals: 984, fans: 300, notBack: 48 },
  huge: { mutuals: 5_200, fans: 2_400_000, notBack: 1_300 },
}

export type SampleSize = keyof typeof SAMPLE_SIZES

const DAY = 86_400_000
const SIX_YEARS = 6 * 365 * DAY
const ACCOUNTS_PER_CHUNK = 100_000

const FIRST = [
  'maya', 'leo', 'ava', 'noah', 'zoe', 'kai', 'ivy', 'eli', 'mia', 'jude', 'nora', 'finn', 'luna', 'omar',
  'sara', 'theo', 'ines', 'hugo', 'lena', 'dani', 'alex', 'sam', 'jo', 'rio', 'tess', 'milo', 'cleo', 'remy',
  'nico', 'june', 'ari', 'beck', 'cass', 'dev', 'elle', 'gus', 'hana', 'isla', 'jax', 'kit',
]
const WORDS = [
  'studio', 'photo', 'films', 'eats', 'codes', 'trips', 'runs', 'draws', 'plays', 'makes', 'daily',
  'official', 'shots', 'vibes', 'notes', 'works', 'lab', 'club', 'arts', 'home', 'garden', 'coffee', 'bikes',
  'books', 'music', 'wild', 'north', 'south', 'paper', 'pixel',
]
const SEPARATORS = ['', '.', '_', '__']

/** Seeded random numbers from 0 to 1 (mulberry32), so the sample is the same every time. */
function seededRandom(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Makes unique usernames like "maya.films", "leo_kai42" and "zoecoffee1234". */
function usernameMaker(random: () => number): () => string {
  const pickOne = (options: string[]) => options[Math.floor(random() * options.length)]
  const used = new Set<string>()

  const makeUsername = () => {
    const first = pickOne(FIRST)
    const style = random()
    if (style < 0.45) return `${first}${pickOne(SEPARATORS)}${pickOne(WORDS)}`
    if (style < 0.75) return `${first}${pickOne(SEPARATORS)}${pickOne(FIRST)}${Math.floor(random() * 100)}`
    return `${pickOne(FIRST)}${pickOne(WORDS)}${Math.floor(random() * 9000 + 100)}`
  }

  return () => {
    let username = makeUsername()
    // The huge sample runs out of short names: a number on the end always finds a free one.
    for (let attempt = 0; used.has(username); attempt++) {
      username = attempt < 20 ? makeUsername() : `${makeUsername()}${used.size}`
    }
    used.add(username)
    return username
  }
}

/** Made-up results for "try sample data" and the tests. The same accounts every time; the dates move with today. */
export async function makeSampleAnalysis(
  size: SampleSize,
  onProgress?: (progress: ParseProgress) => void,
): Promise<Analysis> {
  const random = seededRandom(20240607)
  const nextUsername = usernameMaker(random)
  const now = Math.floor(Date.now() / DAY) * DAY
  const { mutuals, fans, notBack } = SAMPLE_SIZES[size]

  const makeAccount = (): Account => {
    const username = nextUsername()
    return { username, href: profileUrl(username) }
  }
  const randomDate = () => now - Math.floor(random() * SIX_YEARS)

  const followers: Account[] = []
  const following: Account[] = []

  for (let i = 0; i < mutuals; i++) {
    const account = makeAccount()
    const first = randomDate()
    const second = Math.min(now, first + Math.floor(random() * 400 * DAY))
    const youFirst = random() < 0.55
    followers.push({ ...account, followedYouAt: youFirst ? second : first })
    following.push({ ...account, youFollowedAt: youFirst ? first : second })
  }
  for (let i = 0; i < fans; i++) {
    if (i % ACCOUNTS_PER_CHUNK === 0) {
      onProgress?.({ ratio: i / fans, step: 'Making up accounts' })
      await yieldToBrowser()
    }
    // Newest first, like a real export. The power makes recent followers more common than old ones.
    const age = Math.floor((i / fans) ** 1.4 * SIX_YEARS)
    followers.push({ ...makeAccount(), followedYouAt: now - age })
  }
  for (let i = 0; i < notBack; i++) {
    following.push({ ...makeAccount(), youFollowedAt: randomDate() })
  }

  onProgress?.({ ratio: 1, step: 'Comparing lists' })
  await yieldToBrowser()
  return analyze(followers, following)
}
