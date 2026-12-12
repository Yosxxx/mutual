import { loadMoreLabel, PAGE_SIZE } from '@/lib/results/query'
import { formatCount } from '@/lib/utils'
import { Button } from './Button'

export { PAGE_SIZE }

interface LoadMoreProps {
  shown: number
  total: number
  onMore: () => void
  /** Reveal every remaining row at once. */
  onAll: () => void
  loading?: boolean
}

/**
 * List footer: "Showing 10 of 984" with "Show all" and "Show 10 more".
 * "Show all" is hidden once 10 or fewer are left (it would do the same thing); just "Showing all 48" at the end.
 */
export function LoadMore({ shown, total, onMore, onAll, loading = false }: LoadMoreProps) {
  const left = Math.max(0, total - shown)
  const done = left === 0

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 pb-6 pt-10 sm:pt-12">
      <p aria-live="polite" className="text-[13px] text-muted-foreground">
        {done ? `Showing all ${formatCount(total)}` : `Showing ${formatCount(shown)} of ${formatCount(total)}`}
      </p>
      {!done && (
        <div className="flex flex-wrap items-center gap-2">
          {left > PAGE_SIZE && (
            <Button variant="ghost" size="lg" onClick={onAll} disabled={loading}>
              Show all
            </Button>
          )}
          <Button variant="outline" size="lg" onClick={onMore} disabled={loading} aria-busy={loading}>
            {loading ? 'Loading…' : loadMoreLabel(shown, total)}
          </Button>
        </div>
      )}
    </div>
  )
}
