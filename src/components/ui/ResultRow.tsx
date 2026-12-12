import { ArrowUpRight } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import type { Ref } from 'react'
import { Skeleton } from './Skeleton'
import { Avatar } from './Avatar'
import { Highlight } from './SearchField'

interface ResultRowProps {
  /** Zero-based position in the visible list; rendered as 01, 02 … */
  index: number
  username: string
  /** e.g. "You followed · 3 years ago" */
  meta: string
  /** Current search text; matching letters in the username are highlighted. */
  query?: string
  /** Ref to the row link (used to move focus to the first row of a newly loaded page). */
  ref?: Ref<HTMLAnchorElement>
}

const rowLayout = 'flex min-h-20 items-center gap-3 border-b border-border px-0 sm:gap-4'

export const profileUrl = (username: string) => `https://www.instagram.com/${username}/`

/** One account. The whole row is a single link to the Instagram profile (new tab). */
export function ResultRow({ index, username, meta, query, ref }: ResultRowProps) {
  const reduce = useReducedMotion()
  const number = String(index + 1).padStart(2, '0')

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1], delay: reduce ? 0 : Math.min(index % 8, 7) * 0.03 }}
    >
      <a
        ref={ref}
        href={profileUrl(username)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${username}, ${meta}. View on Instagram, opens in a new tab`}
        className={`${rowLayout} group rounded-sm transition-[background-color] duration-150 hover:bg-card focus-visible:outline-offset-[-2px]`}
      >
        <span aria-hidden className="w-6 shrink-0 pl-0 font-mono text-xs text-subtle-foreground sm:w-7">
          {number}
        </span>
        <Avatar username={username} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-[15px] font-medium text-foreground">
            <Highlight text={username} query={query} />
          </span>
          <span className="truncate text-[13px] text-muted-foreground">{meta}</span>
        </span>
        <span aria-hidden className="inline-flex shrink-0 items-center gap-1 pr-2 text-sm font-medium text-foreground">
          View
          <ArrowUpRight className="size-3.5 transition-[transform] duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </a>
    </motion.div>
  )
}

/** Skeleton the same height as <ResultRow>. */
export function ResultRowLoading() {
  return (
    <div role="presentation" className={rowLayout}>
      <Skeleton className="h-3 w-6 shrink-0 sm:w-7" />
      <Skeleton className="size-10 shrink-0 rounded-full" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-3.5 w-28" />
      </div>
      <Skeleton className="mr-2 h-4 w-12 shrink-0" />
    </div>
  )
}
