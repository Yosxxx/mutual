import { loadMoreLabel, PAGE_SIZE } from '@/lib/results/query'
import { Button } from './Button'

interface LoadMoreProps {
  shown: number
  total: number
  /** "Showing 10 of 984", from `listStatus`. */
  status: string
  onMore: () => void
  /** Reveal every remaining row at once. */
  onAll: () => void
}

/**
 * List footer: "Showing 10 of 984" with "Show all" and "Show 10 more".
 * "Show all" is hidden once 10 or fewer are left (it would do the same thing); just "Showing all 48" at the end.
 */
export function LoadMore({ shown, total, status, onMore, onAll }: LoadMoreProps) {
  const left = Math.max(0, total - shown)
  const done = left === 0

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 pb-6 pt-10 sm:pt-12">
      <p className="min-w-0 break-words text-[13px] text-muted-foreground">
        {status}
      </p>
      {!done && (
        <div className="flex flex-wrap items-center gap-2">
          {left > PAGE_SIZE && (
            <Button variant="ghost" size="lg" onClick={onAll}>
              Show all
            </Button>
          )}
          <Button variant="outline" size="lg" onClick={onMore}>
            {loadMoreLabel(shown, total)}
          </Button>
        </div>
      )}
    </div>
  )
}
