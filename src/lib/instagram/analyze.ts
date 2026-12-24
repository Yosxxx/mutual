import type { Account, Analysis } from '../types.ts'

type DateField = 'followedYouAt' | 'youFollowedAt'

/** Indexes one list by username. A username listed twice keeps its earliest known date. */
function byUsername(list: Account[], dateField: DateField): Map<string, Account> {
  const accounts = new Map<string, Account>()

  for (const account of list) {
    const knownDate = accounts.get(account.username)?.[dateField] ?? Infinity
    const date = account[dateField] ?? Infinity
    const isNew = !accounts.has(account.username)
    if (isNew || date < knownDate) accounts.set(account.username, account)
  }

  return accounts
}

/**
 * Compares the two lists. `followers` carry followedYouAt and `following` carry youFollowedAt;
 * mutuals carry both.
 */
export function analyze(followers: Account[], following: Account[]): Analysis {
  const followersByName = byUsername(followers, 'followedYouAt')
  const followingByName = byUsername(following, 'youFollowedAt')

  const mutuals: Account[] = []
  const fans: Account[] = []
  const notBack: Account[] = []

  for (const follower of followersByName.values()) {
    const followed = followingByName.get(follower.username)
    if (followed) mutuals.push({ ...follower, youFollowedAt: followed.youFollowedAt })
    else fans.push(follower)
  }
  for (const followed of followingByName.values()) {
    if (!followersByName.has(followed.username)) notBack.push(followed)
  }

  return {
    followers: [...followersByName.values()],
    following: [...followingByName.values()],
    mutuals,
    fans,
    notBack,
  }
}
