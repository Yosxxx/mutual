import { ArrowDown, ArrowUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

const EDGE = 120 // px from the top/bottom before the matching button appears
const IDLE_MS = 1500 // on narrow screens the buttons fade out this long after scrolling stops

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const narrow = () => window.matchMedia('(max-width: 1023px)') // below this the buttons overlap the content column
const pageBottom = () => document.documentElement.scrollHeight - window.innerHeight

/**
 * Two round buttons, bottom right: back to top and jump to the bottom.
 * Each one only shows when it would move the page; both hide on pages that don't scroll.
 * While a toast is showing they move up to stay clear of it.
 * Below 1024px they only show while scrolling, so they never sit on top of a row's View link.
 */
export function ScrollJump() {
  const [pos, setPos] = useState({ up: false, down: false })
  const [idle, setIdle] = useState(() => narrow().matches)

  useEffect(() => {
    const media = narrow()
    let timer: number | undefined
    const update = () => {
      const y = window.scrollY
      const max = pageBottom()
      const next = { up: y > EDGE, down: max > EDGE && y < max - EDGE }
      setPos((p) => (p.up === next.up && p.down === next.down ? p : next))
    }
    const onScroll = () => {
      update()
      setIdle(false)
      window.clearTimeout(timer)
      if (media.matches) timer = window.setTimeout(() => setIdle(true), IDLE_MS)
    }
    // Rotating a phone or resizing the window can cross that width.
    const onWidth = () => setIdle(media.matches)
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', update)
    media.addEventListener('change', onWidth)
    const ro = new ResizeObserver(update)
    ro.observe(document.body)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', update)
      media.removeEventListener('change', onWidth)
      ro.disconnect()
    }
  }, [])

  const go = (top: number) => window.scrollTo({ top, behavior: reduceMotion() ? 'auto' : 'smooth' })

  const up = pos.up && !idle
  const down = pos.down && !idle

  const button =
    'inline-flex size-10 pointer-coarse:size-11 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground transition-[opacity,background-color,border-color] duration-200 hover:border-input hover:bg-accent [&_svg]:size-4'

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col gap-2 transition-[translate] duration-200 [body:has([data-toast])_&]:-translate-y-28 sm:[body:has([data-toast])_&]:-translate-y-22">
      <button
        type="button"
        aria-label="Back to top"
        tabIndex={up ? 0 : -1}
        aria-hidden={!up}
        onClick={() => go(0)}
        className={cn(button, up ? 'opacity-100' : 'pointer-events-none opacity-0')}
      >
        <ArrowUp />
      </button>
      <button
        type="button"
        aria-label="Jump to the bottom"
        tabIndex={down ? 0 : -1}
        aria-hidden={!down}
        onClick={() => go(pageBottom())}
        className={cn(button, down ? 'opacity-100' : 'pointer-events-none opacity-0')}
      >
        <ArrowDown />
      </button>
    </div>
  )
}
