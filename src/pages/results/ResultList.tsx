import { useEffect, useRef, useState } from 'react'
import type { Account, TabKey } from '@/lib/types'
import { LoadMore } from '@/components/ui/LoadMore'
import { ResultRow } from '@/components/ui/ResultRow'
import { PAGE_SIZE, normaliseQuery, rowMeta } from '@/lib/results/query'

interface ResultListProps {
  list: Account[]
  tab: TabKey
  q: string
  /** How many rows are visible. */
  count: number
  status: string
  onCount: (count: number) => void
}

/** Visible rows + LoadMore. Focus moves to the first new row after "Show more" or "Show all". */
export function ResultList({ list, tab, q, count, status, onCount }: ResultListProps) {
  const rows = useRef<Array<HTMLAnchorElement | null>>([])
  const focusIndex = useRef<number | null>(null)
  const visible = list.slice(0, count)
  const [now] = useState(() => Date.now())

  useEffect(() => {
    if (focusIndex.current === null) return
    rows.current[focusIndex.current]?.focus()
    focusIndex.current = null
  }, [count])

  const more = () => {
    focusIndex.current = count
    onCount(count + PAGE_SIZE)
  }

  const all = () => {
    focusIndex.current = count
    onCount(list.length)
  }

  return (
    <div>
      {visible.map((acc, i) => (
        <ResultRow
          key={acc.username}
          ref={(el) => {
            rows.current[i] = el
          }}
          index={i}
          username={acc.username}
          meta={rowMeta(acc, tab, now)}
          query={normaliseQuery(q)}
        />
      ))}
      <LoadMore shown={visible.length} total={list.length} status={status} onMore={more} onAll={all} />
    </div>
  )
}
