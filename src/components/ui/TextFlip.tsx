import gsap from 'gsap'
import { animate, motion, useMotionValue, useReducedMotion, type AnimationPlaybackControls } from 'motion/react'
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type FlipWord = string | { text: string; className?: string }

export interface TextFlipProps {
  words: FlipWord[]
  /** Milliseconds each word stays on screen. */
  interval?: number
  /** Pill container classes. */
  className?: string
  /** Word text classes. */
  textClassName?: string
  /** Full sentence for screen readers. The animated pill itself is aria-hidden. */
  srLabel?: string
  paused?: boolean
  onIndexChange?: (index: number) => void
}

interface Item {
  text: string
  className?: string
}

const normalize = (w: FlipWord): Item => (typeof w === 'string' ? { text: w } : w)

// overflow-hidden clips the rolling letters to the pill's rounded edge; py keeps descenders clear of it.
const PILL = 'inline-flex items-baseline overflow-hidden rounded-2xl border border-border bg-card px-[0.35em] py-[0.06em]'

/** A pill that cycles through words. Framer Motion owns the width, GSAP owns the characters. */
export function TextFlip(props: TextFlipProps) {
  const reduce = useReducedMotion()
  const items = props.words.map(normalize)
  if (items.length === 0) return null
  const label = props.srLabel ? <span className="sr-only">{props.srLabel}</span> : null

  if (reduce || items.length === 1) {
    const first = items[0]
    return (
      <>
        {label}
        <span aria-hidden="true" className={cn(PILL, props.className, props.textClassName, first.className)}>
          {first.text}
        </span>
      </>
    )
  }

  // Remount when the word list changes so indices, widths and timelines start clean.
  const key = items.map((i) => i.text).join('|')
  return <AnimatedFlip key={key} {...props} items={items} label={label} />
}

interface AnimatedProps extends TextFlipProps {
  items: Item[]
  label: ReactNode
}

function AnimatedFlip({
  items,
  label,
  interval = 2500,
  className,
  textClassName,
  paused = false,
  onIndexChange,
}: AnimatedProps) {
  const rootRef = useRef<HTMLSpanElement>(null)
  const pillRef = useRef<HTMLSpanElement>(null)
  const measurerRef = useRef<HTMLSpanElement>(null)
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([])
  const width = useMotionValue(0)

  const pausedRef = useRef(paused)
  const onChangeRef = useRef(onIndexChange)
  const updateRef = useRef<() => void>(() => undefined)

  useLayoutEffect(() => {
    onChangeRef.current = onIndexChange
  }, [onIndexChange])

  useLayoutEffect(() => {
    pausedRef.current = paused
    updateRef.current()
  }, [paused])

  const count = items.length

  useLayoutEffect(() => {
    const root = rootRef.current
    const pill = pillRef.current
    const measurer = measurerRef.current
    if (!root || !pill || !measurer) return

    const words = wordRefs.current.slice(0, count).filter((w): w is HTMLSpanElement => w !== null)
    const chars = (el: HTMLElement) => el.querySelectorAll<HTMLElement>('[data-c]')

    let idx = 0
    let widths: number[] = []
    let busy = false
    let call: gsap.core.Tween | null = null
    let tl: gsap.core.Timeline | null = null
    let spring: AnimationPlaybackControls | null = null
    let disposed = false
    const flags = { hover: false, focus: false, hidden: document.hidden, visible: true }

    const applyWidth = (w: number) => {
      pill.style.width = `${w}px`
      width.set(w)
    }

    const measure = () => {
      widths = Array.from(measurer.querySelectorAll<HTMLElement>('[data-m]'), (n) => n.getBoundingClientRect().width)
      if (!busy && widths[idx] !== undefined) {
        spring?.stop()
        applyWidth(widths[idx])
      }
    }

    const ctx = gsap.context(() => {
      gsap.set(words, { visibility: (i: number) => (i === 0 ? 'visible' : 'hidden') })
    }, root)

    const blocked = () => pausedRef.current || flags.hover || flags.focus || flags.hidden || !flags.visible

    const schedule = () => {
      if (disposed || busy) return
      if (blocked()) {
        call?.kill()
        call = null
        return
      }
      if (call) return
      ctx.add(() => {
        call = gsap.delayedCall(interval / 1000, advance)
      })
    }

    function advance() {
      call = null
      if (disposed || busy) return
      if (blocked()) return
      const from = idx
      const to = (from + 1) % count
      const outEl = words[from]
      const inEl = words[to]
      if (!outEl || !inEl) return
      idx = to
      busy = true
      onChangeRef.current?.(to)

      // Width starts in the same call as the character timeline and finishes (0.3s) before the
      // incoming letters settle, so the pill never clips a word that is wider than the last one.
      spring?.stop()
      spring = animate(width, widths[to] ?? width.get(), { duration: 0.3, ease: [0.22, 1, 0.36, 1] })

      ctx.add(() => {
        gsap.set(inEl, { visibility: 'visible' })
        tl = gsap
          .timeline({
            onComplete: () => {
              gsap.set(outEl, { visibility: 'hidden' })
              busy = false
              tl = null
              // Re-measure: a resize or late font load during the flip was skipped while busy.
              measure()
              schedule()
            },
          })
          .to(
            chars(outEl),
            { yPercent: -100, opacity: 0, filter: 'blur(6px)', stagger: 0.018, duration: 0.35, ease: 'power2.in' },
            0,
          )
          .fromTo(
            chars(inEl),
            { yPercent: 100, opacity: 0, filter: 'blur(6px)' },
            {
              yPercent: 0,
              opacity: 1,
              filter: 'blur(0px)',
              stagger: 0.025,
              duration: 0.5,
              ease: 'power3.out',
              clearProps: 'filter',
            },
            0.1,
          )
      })
    }

    updateRef.current = schedule

    measure()
    // Fix the pill at the first word's width before first paint.
    if (widths[0] !== undefined) applyWidth(widths[0])
    void document.fonts.ready.then(() => {
      if (!disposed) measure()
    })

    const ro = new ResizeObserver(measure)
    ro.observe(measurer)
    measurer.querySelectorAll('[data-m]').forEach((n) => ro.observe(n))

    const io = new IntersectionObserver((entries) => {
      const e = entries[entries.length - 1]
      if (!e) return
      flags.visible = e.isIntersecting
      schedule()
    })
    io.observe(root)

    const on = (key: keyof typeof flags, value: boolean) => () => {
      flags[key] = value
      schedule()
    }
    const onEnter = on('hover', true)
    const onLeave = on('hover', false)
    const onFocusIn = on('focus', true)
    const onFocusOut = on('focus', false)
    const onVis = () => {
      flags.hidden = document.hidden
      schedule()
    }
    root.addEventListener('pointerenter', onEnter)
    root.addEventListener('pointerleave', onLeave)
    root.addEventListener('focusin', onFocusIn)
    root.addEventListener('focusout', onFocusOut)
    document.addEventListener('visibilitychange', onVis)

    schedule()

    return () => {
      disposed = true
      updateRef.current = () => undefined
      call?.kill()
      tl?.kill()
      spring?.stop()
      ro.disconnect()
      io.disconnect()
      root.removeEventListener('pointerenter', onEnter)
      root.removeEventListener('pointerleave', onLeave)
      root.removeEventListener('focusin', onFocusIn)
      root.removeEventListener('focusout', onFocusOut)
      document.removeEventListener('visibilitychange', onVis)
      ctx.revert()
    }
  }, [count, interval, width])

  const pillClasses = cn(PILL, className, textClassName)

  return (
    <span ref={rootRef} className="relative inline-flex align-baseline">
      {label}
      <motion.span ref={pillRef} aria-hidden="true" className={pillClasses} style={{ width }}>
        <span className="relative -mx-[0.12em] -my-[0.15em] block min-w-0 flex-1 overflow-clip px-[0.12em] py-[0.15em]">
          {/* In-flow sizer gives the box a line height and a text baseline. */}
          <span className="invisible">&#8203;</span>
          {items.map((item, i) => (
            <span
              key={item.text}
              ref={(el) => {
                wordRefs.current[i] = el
              }}
              className={cn(
                'absolute left-1/2 top-[0.15em] -translate-x-1/2 whitespace-nowrap',
                item.className,
              )}
              style={i === 0 ? undefined : { visibility: 'hidden' }}
            >
              {Array.from(item.text).map((ch, c) => (
                <span key={c} data-c="" className="inline-block will-change-transform">
                  {ch === ' ' ? ' ' : ch}
                </span>
              ))}
            </span>
          ))}
        </span>
      </motion.span>
      <span
        ref={measurerRef}
        aria-hidden="true"
        className="pointer-events-none invisible absolute left-0 top-0 flex flex-col items-start whitespace-nowrap"
      >
        {items.map((item) => (
          <span key={item.text} data-m="" className={pillClasses}>
            {item.text}
          </span>
        ))}
      </span>
    </span>
  )
}
