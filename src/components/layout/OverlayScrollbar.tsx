import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

const INSET = 3
const MIN_THUMB = 32

const metrics = () => {
  const vh = window.innerHeight
  const sh = document.documentElement.scrollHeight
  const track = Math.max(0, vh - INSET * 2)
  const thumb = Math.min(track, Math.max(MIN_THUMB, (vh * vh) / sh))
  return { overflowing: sh > vh + 1, thumb, maxScroll: Math.max(1, sh - vh), travel: Math.max(0, track - thumb) }
}

/** Overlay thumb for the document scroll. Always visible while the page can scroll; takes no layout space. */
export function OverlayScrollbar() {
  const thumbRef = useRef<HTMLDivElement>(null)
  const [overflowing, setOverflowing] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [coarse, setCoarse] = useState(false)
  const dragStart = useRef({ y: 0, scroll: 0 })

  const position = useCallback(() => {
    const el = thumbRef.current
    if (!el) return
    const m = metrics()
    const progress = Math.min(1, Math.max(0, window.scrollY / m.maxScroll))
    el.style.height = `${m.thumb}px`
    el.style.transform = `translateY(${INSET + progress * m.travel}px)`
  }, [])

  useEffect(() => {
    const update = () => {
      setOverflowing(metrics().overflowing)
      position()
    }
    const mq = window.matchMedia('(pointer: coarse)')
    const syncCoarse = () => setCoarse(mq.matches)
    syncCoarse()
    mq.addEventListener('change', syncCoarse)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    const ro = new ResizeObserver(update)
    ro.observe(document.body)
    update()

    return () => {
      mq.removeEventListener('change', syncCoarse)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      ro.disconnect()
      document.body.style.userSelect = ''
    }
  }, [position])

  // Position the thumb as soon as it mounts (overflow can appear after first paint).
  useLayoutEffect(() => {
    if (overflowing) position()
  }, [overflowing, position])

  if (!overflowing) return null

  const onThumbDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    e.preventDefault()
    e.stopPropagation()
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true)
    dragStart.current = { y: e.clientY, scroll: window.scrollY }
    document.body.style.userSelect = 'none'
  }
  const onThumbMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const m = metrics()
    const ratio = m.maxScroll / Math.max(1, m.travel)
    window.scrollTo({
      top: dragStart.current.scroll + (e.clientY - dragStart.current.y) * ratio,
      behavior: 'instant',
    })
  }
  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(false)
    document.body.style.userSelect = ''
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
  }
  const onTrackDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    const thumbRect = thumbRef.current?.getBoundingClientRect()
    if (!thumbRect) return
    const dir = e.clientY < thumbRect.top ? -1 : e.clientY > thumbRect.bottom ? 1 : 0
    if (dir === 0) return
    window.scrollBy({ top: dir * window.innerHeight * 0.9, behavior: 'instant' })
  }

  return (
    <div aria-hidden="true">
      {!coarse && (
        <div
          className="fixed inset-y-0 right-0 z-50 w-3"
          onPointerDown={onTrackDown}
        />
      )}
      <div
        ref={thumbRef}
        onPointerDown={onThumbDown}
        onPointerMove={onThumbMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className={[
          'fixed right-[3px] top-0 z-50 rounded-full touch-none will-change-transform',
          'transition-[width,background-color] duration-150 motion-reduce:transition-none',
          dragging ? 'w-2 bg-foreground/45' : 'w-1.5 bg-foreground/25 hover:w-2 hover:bg-foreground/45',
          coarse ? 'pointer-events-none' : '',
        ].join(' ')}
      />
    </div>
  )
}
