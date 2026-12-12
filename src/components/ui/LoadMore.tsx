import { formatCount } from '@/lib/utils'
import { Button } from './Button'

export const PAGE_SIZE = 8

interface LoadMoreProps {
  shown: number
  total: number
  onMore: () => void
  loading?: boolean
}

/** List footer: "Showing 8 of 984" + outline button; just "Showing all 48" when finished. */
export function LoadMore({ shown, total, onMore, loading = false }: LoadMoreProps) {
  const left = Math.max(0, total - shown)
  const done = left === 0
  const next = Math.min(PAGE_SIZE, left)

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 pb-6 pt-10 sm:pt-12">
      <p aria-live="polite" className="text-[13px] text-muted-foreground">
        {done ? `Showing all ${formatCount(total)}` : `Showing ${formatCount(shown)} of ${formatCount(total)}`}
      </p>
      {!done && (
        <Button variant="outline" size="lg" onClick={onMore} disabled={loading} aria-busy={loading}>
          {loading ? 'Loading…' : left <= PAGE_SIZE ? `Show ${next} more` : `Show ${next} more (${formatCount(left)} left)`}
        </Button>
      )}
    </div>
  )
}
