import type { Analysis } from '@/lib/types'
import { Stat } from '@/components/ui/Stat'

export function StatsRow({ analysis }: { analysis: Analysis }) {
  return (
    <section aria-label="Summary" className="mt-12 grid grid-cols-2 gap-y-8 sm:mt-16 sm:grid-cols-4">
      <Stat value={analysis.followers.length} label="Followers" />
      <Stat value={analysis.following.length} label="Following" divider />
      <Stat value={analysis.mutuals.length} label="Mutuals" divider className="max-sm:border-l-0 max-sm:pl-0" />
      <Stat value={analysis.fans.length} label="Fans" divider />
    </section>
  )
}
