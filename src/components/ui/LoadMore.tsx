import { MAX_ROWS_PER_PRESS, PAGE_SIZE } from '@/lib/results/query'
import { formatCount } from '@/lib/utils'
import { Button } from './Button'

interface LoadMoreProps {
  shown: number
  total: number
  /** "Showing 10 of 984", from `listStatus`. */
  status: string
  /** Asks for this many extra rows. */
  onShow: (extraRows: number) => void
}

/** List footer: the status line with "Show all" (or "Show 1,000 more" in very long lists) and "Show 10 more". */
export function LoadMore({ shown, total, status, onShow }: LoadMoreProps) {
  const left = total - shown
  const nextPage = Math.min(PAGE_SIZE, left)
  const nextBatch = Math.min(MAX_ROWS_PER_PRESS, left)

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 pb-6 pt-10 sm:pt-12">
      <p className="min-w-0 break-words text-[13px] text-muted-foreground">{status}</p>
      {left > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {/* With 10 or fewer left, both buttons would do the same. */}
          {left > PAGE_SIZE && (
            <Button variant="ghost" size="lg" onClick={() => onShow(nextBatch)}>
              {nextBatch === left ? 'Show all' : `Show ${formatCount(nextBatch)} more`}
            </Button>
          )}
          <Button variant="outline" size="lg" onClick={() => onShow(nextPage)}>
            Show {nextPage} more
          </Button>
        </div>
      )}
    </div>
  )
}
