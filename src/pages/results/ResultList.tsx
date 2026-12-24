import { useEffect, useRef, useState } from 'react'
import { LoadMore } from '@/components/ui/LoadMore'
import { ResultRow } from '@/components/ui/ResultRow'
import { rowMeta } from '@/lib/results/query'
import type { Account, TabKey } from '@/lib/types'

interface ResultListProps {
  list: Account[]
  tab: TabKey
  /** Cleaned search text, to highlight in the usernames. */
  search: string
  /** How many rows to show. */
  visibleCount: number
  status: string
  onShow: (visibleCount: number) => void
}

/** The visible rows and the footer. Showing more rows moves focus to the first new one. */
export function ResultList({ list, tab, search, visibleCount, status, onShow }: ResultListProps) {
  const [now] = useState(() => Date.now())
  const rowsRef = useRef<HTMLDivElement>(null)
  const rowToFocus = useRef<number | null>(null)
  const visible = list.slice(0, visibleCount)

  useEffect(() => {
    if (rowToFocus.current === null) return
    rowsRef.current?.querySelectorAll<HTMLAnchorElement>('.result-row')[rowToFocus.current]?.focus()
    rowToFocus.current = null
  }, [visibleCount])

  const showMore = (extraRows: number) => {
    rowToFocus.current = visible.length
    onShow(visible.length + extraRows)
  }

  return (
    <>
      <div ref={rowsRef}>
        {visible.map((account, index) => (
          <ResultRow
            key={account.username}
            index={index}
            username={account.username}
            meta={rowMeta(account, tab, now)}
            search={search}
          />
        ))}
      </div>
      <LoadMore shown={visible.length} total={list.length} status={status} onShow={showMore} />
    </>
  )
}
