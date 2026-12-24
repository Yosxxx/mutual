import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { analyze } from './instagram/analyze.ts'
import { profileUrl } from './instagram/links.ts'
import type { Account, Analysis } from './types.ts'

const STORAGE_KEY = 'mutual:analysis'

interface AnalysisContextValue {
  analysis: Analysis | null
  setAnalysis: (analysis: Analysis) => void
}

const AnalysisContext = createContext<AnalysisContextValue | null>(null)

/** Only the two source lists are stored, as small [username, date] pairs. The rest is rebuilt on load. */
type StoredAccount = [username: string, date: number | null]

interface StoredAnalysis {
  followers: StoredAccount[]
  following: StoredAccount[]
}

function isStoredList(value: unknown): value is StoredAccount[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        Array.isArray(item) && typeof item[0] === 'string' && (item[1] === null || typeof item[1] === 'number'),
    )
  )
}

function isStoredAnalysis(value: unknown): value is StoredAnalysis {
  if (typeof value !== 'object' || value === null) return false
  const stored = value as Record<string, unknown>
  return isStoredList(stored.followers) && isStoredList(stored.following)
}

function loadAnalysis(): Analysis | null {
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null')
    if (!isStoredAnalysis(stored)) return null

    const followers = stored.followers.map(
      ([username, date]): Account => ({ username, href: profileUrl(username), followedYouAt: date ?? undefined }),
    )
    const following = stored.following.map(
      ([username, date]): Account => ({ username, href: profileUrl(username), youFollowedAt: date ?? undefined }),
    )
    return analyze(followers, following)
  } catch {
    return null
  }
}

function saveAnalysis(analysis: Analysis): void {
  const stored: StoredAnalysis = {
    followers: analysis.followers.map((account) => [account.username, account.followedYouAt ?? null]),
    following: analysis.following.map((account) => [account.username, account.youFollowedAt ?? null]),
  }

  try {
    // Remove the old results first: if the new ones don't fit, a refresh must not bring the old ones back.
    sessionStorage.removeItem(STORAGE_KEY)
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(stored))
  } catch {
    // Storage is full or blocked: the results still work until the page is refreshed.
  }
}

/** Keeps the current results in memory and in sessionStorage, so they survive a refresh but not a closed tab. */
export function AnalysisProvider({ children }: { children: ReactNode }) {
  const [analysis, setAnalysisState] = useState<Analysis | null>(loadAnalysis)

  const setAnalysis = useCallback((next: Analysis) => {
    setAnalysisState(next)
    saveAnalysis(next)
  }, [])

  const value = useMemo(() => ({ analysis, setAnalysis }), [analysis, setAnalysis])
  return <AnalysisContext.Provider value={value}>{children}</AnalysisContext.Provider>
}

export function useAnalysis(): AnalysisContextValue {
  const context = useContext(AnalysisContext)
  if (!context) throw new Error('useAnalysis must be used inside <AnalysisProvider>')
  return context
}
