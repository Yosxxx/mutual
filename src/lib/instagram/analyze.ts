import type { Account, Analysis } from '../types.ts'

/** Merge duplicate usernames inside one list (keeps the earliest known timestamps). */
function pick(a: number | undefined, b: number | undefined): number | undefined {
  if (a === undefined) return b
  if (b === undefined) return a
  return Math.min(a, b)
}

function dedupe(list: Account[]): Map<string, Account> {
  const map = new Map<string, Account>()
  for (const acc of list) {
    const prev = map.get(acc.username)
    if (!prev) {
      map.set(acc.username, { ...acc })
      continue
    }
    prev.followedYouAt = pick(prev.followedYouAt, acc.followedYouAt)
    prev.youFollowedAt = pick(prev.youFollowedAt, acc.youFollowedAt)
  }
  return map
}

function withDates(base: Account, followedYouAt?: number, youFollowedAt?: number): Account {
  const acc: Account = { username: base.username, href: base.href }
  if (followedYouAt !== undefined) acc.followedYouAt = followedYouAt
  if (youFollowedAt !== undefined) acc.youFollowedAt = youFollowedAt
  return acc
}

/**
 * Pure comparison of the two lists. O(n) via Maps.
 * `followers` carry followedYouAt, `following` carry youFollowedAt; derived lists carry both when known.
 */
export function analyze(followers: Account[], following: Account[], fileName: string): Analysis {
  const followerMap = dedupe(followers)
  const followingMap = dedupe(following)

  const mutuals: Account[] = []
  const fans: Account[] = []
  const notBack: Account[] = []

  for (const [username, f] of followerMap) {
    const mine = followingMap.get(username)
    if (mine) mutuals.push(withDates(f, f.followedYouAt, mine.youFollowedAt))
    else fans.push(withDates(f, f.followedYouAt, undefined))
  }
  for (const [username, m] of followingMap) {
    if (!followerMap.has(username)) notBack.push(withDates(m, undefined, m.youFollowedAt))
  }

  return {
    fileName,
    analyzedAt: Date.now(),
    followers: [...followerMap.values()],
    following: [...followingMap.values()],
    mutuals,
    fans,
    notBack,
  }
}
