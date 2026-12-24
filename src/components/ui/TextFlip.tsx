import gsap from 'gsap'
import { useReducedMotion } from 'motion/react'
import { useLayoutEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

/** Text without spaces, e.g. "loyal.", and its colour class. */
interface FlipWord {
  text: string
  className: string
}

interface TextFlipProps {
  words: FlipWord[]
  className?: string
}

const SECONDS_PER_WORD = 2.5

// overflow-hidden clips the rolling letters to the pill's rounded edge; py keeps descenders clear of it.
const PILL = 'inline-flex items-baseline overflow-hidden rounded-2xl border border-border bg-card px-[0.35em] py-[0.06em]'

/** A pill that rolls through words. Shows only the first word under reduced motion. Hidden from screen readers. */
export function TextFlip({ words, className }: TextFlipProps) {
  const reduceMotion = useReducedMotion()
  const [firstWord] = words

  if (reduceMotion) {
    return (
      <span aria-hidden className={cn(PILL, className, firstWord.className)}>
        {firstWord.text}
      </span>
    )
  }
  return <RollingPill words={words} className={className} />
}

function RollingPill({ words, className }: TextFlipProps) {
  const pillRef = useRef<HTMLSpanElement>(null)
  const measurerRef = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const pill = pillRef.current
    const measurer = measurerRef.current
    if (!pill || !measurer) return

    const wordElements = Array.from(pill.querySelectorAll<HTMLElement>('[data-word]'))
    const lettersOf = (word: HTMLElement) => word.querySelectorAll('[data-letter]')
    const widthOf = (index: number) => measurer.children[index].getBoundingClientRect().width

    let current = 0
    let roll: gsap.core.Timeline | null = null

    const fitPillToWord = () => {
      const rolling = roll?.isActive() ?? false
      if (!rolling) gsap.set(pill, { width: widthOf(current) })
    }

    const rollToNextWord = () => {
      const leaving = wordElements[current]
      current = (current + 1) % wordElements.length
      const arriving = wordElements[current]

      gsap.set(arriving, { visibility: 'visible' })
      roll = gsap
        .timeline({
          onComplete: () => {
            gsap.set(leaving, { visibility: 'hidden' })
            fitPillToWord() // the size may have changed while the letters were rolling
            timer.restart(true)
          },
        })
        // The width settles before the arriving letters do, so the pill never clips a word wider than the last one.
        .to(pill, { width: widthOf(current), duration: 0.3, ease: 'power3.out' }, 0)
        .to(
          lettersOf(leaving),
          { yPercent: -100, opacity: 0, filter: 'blur(6px)', stagger: 0.018, duration: 0.35, ease: 'power2.in' },
          0,
        )
        .fromTo(
          lettersOf(arriving),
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
    }

    const timer = gsap.delayedCall(SECONDS_PER_WORD, rollToNextWord)
    fitPillToWord()

    // Hovering holds the current word.
    const hold = () => timer.pause()
    const release = () => timer.resume()
    pill.addEventListener('pointerenter', hold)
    pill.addEventListener('pointerleave', release)

    // The words change size with the window and when the font finishes loading.
    const observer = new ResizeObserver(fitPillToWord)
    for (const word of measurer.children) observer.observe(word)

    return () => {
      timer.kill()
      roll?.kill()
      observer.disconnect()
      pill.removeEventListener('pointerenter', hold)
      pill.removeEventListener('pointerleave', release)
    }
  }, [words])

  const pillClasses = cn(PILL, className)

  return (
    <span aria-hidden className="relative inline-flex align-baseline">
      <span ref={pillRef} className={pillClasses}>
        <span className="relative -mx-[0.12em] -my-[0.15em] block min-w-0 flex-1 overflow-clip px-[0.12em] py-[0.15em]">
          {/* The words are absolutely positioned; this invisible character gives the pill its height and baseline. */}
          <span className="invisible">&#8203;</span>
          {words.map((word, index) => (
            <span
              key={word.text}
              data-word
              className={cn('absolute left-1/2 top-[0.15em] -translate-x-1/2 whitespace-nowrap', word.className)}
              style={{ visibility: index === 0 ? 'visible' : 'hidden' }}
            >
              {Array.from(word.text).map((letter, letterIndex) => (
                <span key={letterIndex} data-letter className="inline-block will-change-transform">
                  {letter}
                </span>
              ))}
            </span>
          ))}
        </span>
      </span>
      {/* Invisible copies of every word in its own pill, to measure how wide the pill must be. */}
      <span
        ref={measurerRef}
        className="pointer-events-none invisible absolute left-0 top-0 flex flex-col items-start whitespace-nowrap"
      >
        {words.map((word) => (
          <span key={word.text} className={pillClasses}>
            {word.text}
          </span>
        ))}
      </span>
    </span>
  )
}
