import { useEffect, useRef } from 'react'
import { FilterChip } from '@/components/ui/FilterChip'
import type { FilterCount } from '@/lib/results/query'
import type { FilterKey } from '@/lib/types'

interface FiltersProps {
  options: FilterCount[]
  active: FilterKey
  onChange: (filter: FilterKey) => void
}

/** The filter chips. They wrap from 640px; on phones they are one row that scrolls sideways. */
export function Filters({ options, active, onChange }: FiltersProps) {
  const rowRef = useRef<HTMLDivElement>(null)

  // Keep the active chip in view when the row scrolls.
  useEffect(() => {
    const row = rowRef.current
    const chip = row?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (row && chip) row.scrollLeft = chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2
  }, [options, active])

  return (
    <div
      ref={rowRef}
      role="group"
      aria-label="Filter"
      className="relative flex gap-2 pb-4 pt-5 max-sm:-mx-6 max-sm:overflow-x-auto max-sm:px-6 max-sm:[scrollbar-width:none] sm:flex-wrap"
    >
      {options.map(({ key, label, count }) => (
        <FilterChip key={key} label={label} count={count} selected={key === active} onClick={() => onChange(key)} />
      ))}
    </div>
  )
}
