import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Account, Analysis } from './types.ts'
import { analyze } from './instagram/analyze.ts'

const KEY = 'mutual:analysis'

interface AnalysisContextValue {
  analysis: Analysis | null
  setAnalysis: (a: Analysis | null) => void
  clear: () => void
}

const AnalysisContext = createContext<AnalysisContextValue | null>(null)

/** Compact storage form: [username, timestamp|null] tuples; derived lists are rebuilt on load. */
type Tuple = [string, number | null]
interface Stored {
  fileName: string
  analyzedAt: number
  followers: Tuple[]
  following: Tuple[]
}

function pack(list: Account[], field: 'followedYouAt' | 'youFollowedAt'): Tuple[] {
  return list.map((a) => [a.username, a[field] ?? null])
}

function unpack(list: Tuple[], field: 'followedYouAt' | 'youFollowedAt'): Account[] {
  return list.map(([username, ts]) => {
    const acc: Account = { username, href: `https://www.instagram.com/${username}/` }
    if (ts !== null) acc[field] = ts
    return acc
  })
}

function isTuples(v: unknown): v is Tuple[] {
  return (
    Array.isArray(v) &&
    v.every(
      (t) =>
        Array.isArray(t) &&
        typeof t[0] === 'string' &&
        (t[1] === null || typeof t[1] === 'number'),
    )
  )
}

function isStored(v: unknown): v is Stored {
  if (typeof v !== 'object' || v === null) return false
  const o = v as Record<string, unknown>
  return (
    typeof o.fileName === 'string' &&
    typeof o.analyzedAt === 'number' &&
    isTuples(o.followers) &&
    isTuples(o.following)
  )
}

function load(): Analysis | null {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (!isStored(parsed)) return null
    const result = analyze(
      unpack(parsed.followers, 'followedYouAt'),
      unpack(parsed.following, 'youFollowedAt'),
      parsed.fileName,
    )
    return { ...result, analyzedAt: parsed.analyzedAt }
  } catch {
    return null
  }
}

function save(a: Analysis | null): void {
  try {
    if (!a) {
      sessionStorage.removeItem(KEY)
      return
    }
    const stored: Stored = {
      fileName: a.fileName,
      analyzedAt: a.analyzedAt,
      followers: pack(a.followers, 'followedYouAt'),
      following: pack(a.following, 'youFollowedAt'),
    }
    sessionStorage.setItem(KEY, JSON.stringify(stored))
  } catch {
    // quota exceeded or storage unavailable: keep working in memory only
  }
}

export function AnalysisProvider({ children }: { children: ReactNode }) {
  const [analysis, setState] = useState<Analysis | null>(load)

  const setAnalysis = useCallback((a: Analysis | null) => {
    setState(a)
    save(a)
  }, [])
  const clear = useCallback(() => setAnalysis(null), [setAnalysis])

  const value = useMemo(() => ({ analysis, setAnalysis, clear }), [analysis, setAnalysis, clear])
  return <AnalysisContext.Provider value={value}>{children}</AnalysisContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAnalysis(): AnalysisContextValue {
  const ctx = useContext(AnalysisContext)
  if (!ctx) throw new Error('useAnalysis must be used inside <AnalysisProvider>')
  return ctx
}
