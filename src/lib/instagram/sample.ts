import type { Account, Analysis } from '../types.ts'
import { analyze } from './analyze.ts'
import { profileUrl } from './links.ts'

const FIRST = ['maya','leo','ava','noah','zoe','kai','ivy','eli','mia','jude','nora','finn','luna','omar','sara','theo','ines','hugo','lena','dani','alex','sam','jo','rio','tess','milo','cleo','remy','nico','june','ari','beck','cass','dev','elle','gus','hana','isla','jax','kit']
const WORDS = ['studio','photo','films','eats','codes','trips','runs','draws','plays','makes','daily','official','shots','vibes','notes','works','lab','club','arts','home','garden','coffee','bikes','books','music','wild','north','south','paper','pixel']
const SEPS = ['', '.', '_', '__']

function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const DAY = 86_400_000

/** Deterministic fake data (~1,284 followers / ~1,032 following). Behind "try sample data", and used by the tests. */
export function makeSampleAnalysis(): Analysis {
  const rnd = mulberry32(20240607)
  const pickOne = <T>(xs: T[]): T => xs[Math.floor(rnd() * xs.length)]
  const now = Math.floor(Date.now() / DAY) * DAY
  const used = new Set<string>()

  const makeName = (): string => {
    for (;;) {
      const first = pickOne(FIRST)
      const style = rnd()
      let name: string
      if (style < 0.45) name = `${first}${pickOne(SEPS)}${pickOne(WORDS)}`
      else if (style < 0.75) name = `${first}${pickOne(SEPS)}${pickOne(FIRST)}${Math.floor(rnd() * 100)}`
      else name = `${pickOne(FIRST)}${pickOne(WORDS)}${Math.floor(rnd() * 9000 + 100)}`
      if (!used.has(name)) {
        used.add(name)
        return name
      }
    }
  }
  const acc = (username: string): Account => ({ username, href: profileUrl(username) })
  /** `bias` > 1 skews towards older (earlier) dates. */
  const ago = (maxYears: number, bias: number) => now - Math.floor(Math.pow(rnd(), bias) * maxYears * 365 * DAY)

  const followers: Account[] = []
  const following: Account[] = []
  const MUTUALS = 984
  const FANS = 300
  const NOT_BACK = 48

  for (let i = 0; i < MUTUALS; i++) {
    const name = makeName()
    const first = ago(6, 1)
    const second = Math.min(now, first + Math.floor(rnd() * 400 * DAY))
    const youFirst = rnd() < 0.55
    followers.push({ ...acc(name), followedYouAt: youFirst ? second : first })
    following.push({ ...acc(name), youFollowedAt: youFirst ? first : second })
  }
  for (let i = 0; i < FANS; i++) followers.push({ ...acc(makeName()), followedYouAt: ago(6, 1.4) })
  for (let i = 0; i < NOT_BACK; i++) following.push({ ...acc(makeName()), youFollowedAt: ago(6, 0.8) })

  // Instagram lists newest first.
  followers.sort((a, b) => (b.followedYouAt ?? 0) - (a.followedYouAt ?? 0))
  following.sort((a, b) => (b.youFollowedAt ?? 0) - (a.youFollowedAt ?? 0))
  return analyze(followers, following, 'instagram-sample-export.zip')
}
