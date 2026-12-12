import { motion, useReducedMotion } from 'motion/react'
import { headline } from '@/lib/results/query'
import type { TabKey } from '@/lib/types'

interface HeadlineProps {
  tab: TabKey
  /** The tab's total, before filter and search. */
  count: number
}

/** Big two-line headline. The serif line rises in whenever its text changes. */
export function Headline({ tab, count }: HeadlineProps) {
  const reduce = useReducedMotion()
  const { lead, serif } = headline(tab, count)

  return (
    <h1 className="pt-[clamp(32px,8vw,124px)]">
      <span className="block text-[clamp(44px,11vw,80px)] font-medium leading-[1.05] tracking-[-0.04em]">{lead}</span>
      <motion.span
        key={serif}
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
        className="block font-serif text-[clamp(48px,12vw,88px)] italic leading-[1.15] tracking-[-0.02em] text-brand"
      >
        {serif}
      </motion.span>
    </h1>
  )
}
