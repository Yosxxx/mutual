import { ArrowDown, ArrowUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

const EDGE = 120 // px from the top/bottom before the matching button appears

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const pageBottom = () => document.documentElement.scrollHeight - window.innerHeight

/**
 * Two round buttons, bottom right: back to top and jump to the bottom.
 * Each one only shows when it would move the page; both hide on pages that don't scroll.
 */
export function ScrollJump() {
  const [pos, setPos] = useState({ up: false, down: false })

  useEffect(() => {
    const update = () => {
      const y = window.scrollY
      const max = pageBottom()
      const next = { up: y > EDGE, down: max > EDGE && y < max - EDGE }
      setPos((p) => (p.up === next.up && p.down === next.down ? p : next))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    const ro = new ResizeObserver(update)
    ro.observe(document.body)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      ro.disconnect()
    }
  }, [])

  const go = (top: number) => window.scrollTo({ top, behavior: reduceMotion() ? 'auto' : 'smooth' })

  const button =
    'inline-flex size-10 pointer-coarse:size-11 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground transition-[opacity,background-color,border-color] duration-200 hover:border-input hover:bg-accent [&_svg]:size-4'

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col gap-2">
      <button
        type="button"
        aria-label="Back to top"
        tabIndex={pos.up ? 0 : -1}
        aria-hidden={!pos.up}
        onClick={() => go(0)}
        className={cn(button, pos.up ? 'opacity-100' : 'pointer-events-none opacity-0')}
      >
        <ArrowUp />
      </button>
      <button
        type="button"
        aria-label="Jump to the bottom"
        tabIndex={pos.down ? 0 : -1}
        aria-hidden={!pos.down}
        onClick={() => go(pageBottom())}
        className={cn(button, pos.down ? 'opacity-100' : 'pointer-events-none opacity-0')}
      >
        <ArrowDown />
      </button>
    </div>
  )
}
