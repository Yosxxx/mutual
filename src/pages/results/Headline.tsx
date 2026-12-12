import { headline } from '@/lib/results/query'
import type { TabKey } from '@/lib/types'

interface HeadlineProps {
  tab: TabKey
  /** The tab's total, before filter and search. */
  count: number
}

/** Big two-line headline. Static: switching tabs swaps the text with no animation. */
export function Headline({ tab, count }: HeadlineProps) {
  const { lead, serif } = headline(tab, count)

  return (
    <h1 className="pt-[clamp(32px,8vw,124px)]">
      <span className="block text-[clamp(44px,11vw,80px)] font-medium leading-[1.05] tracking-[-0.04em]">{lead}</span>
      <span
        className="block font-serif text-[clamp(48px,12vw,88px)] italic leading-[1.15] tracking-[-0.02em] text-brand"
      >
        {serif}
      </span>
    </h1>
  )
}
