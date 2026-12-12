import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { TextFlip } from '@/components/ui/TextFlip'
import heroBust from '@/assets/hero-bust.jpg'

const QUOTE = {
  lines: ["Behind every follow, someone's watching.", 'Some are real. Most are not.'],
  lead: 'Every profile is a',
  words: [
    { text: 'loyal.', className: 'text-success' },
    { text: 'fake.', className: 'text-warning' },
    { text: 'ghost.', className: 'text-brand' },
    { text: 'watcher.', className: 'text-brand' },
  ],
  srLabel:
    "Behind every follow, someone's watching. Some are real. Most are not. Every profile is loyal, fake, a ghost, or a watcher.",
}

// Lead-in lines stay small so 'Every profile is a' carries the emphasis; on phones each fits on one or two short lines.
const LINE = 'block text-[clamp(1rem,0.55rem+1.7vw,1.75rem)] leading-[1.3] tracking-[-0.025em] text-balance'

export default function Home() {
  const reduce = useReducedMotion()

  useEffect(() => {
    document.title = 'mutual.'
  }, [])

  // Staggered entrance: lines 0-2 are 0.12s apart; the description and buttons follow line 2 by 0.15s.
  const reveal = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] as const },
        }
  const tail = 2 * 0.12 + 0.15

  return (
    <main
      id="main"
      className="mx-auto flex min-h-[calc(100svh-5rem)] w-full max-w-[1320px] flex-col items-center justify-center px-6 pb-[8vh] text-center sm:min-h-[calc(100svh-6rem)]"
    >
      {/* Decorative backdrop: the bust, blurred and dimmed behind the hero. Dark mode screens away its black background;
          light mode inverts it and multiplies, so it reads as a faint shadowy face on the off-white page. */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background">
        <img
          src={heroBust}
          alt=""
          decoding="async"
          className="size-full scale-110 object-cover object-center opacity-[0.14] blur-[6px] contrast-[1.35] invert mix-blend-multiply [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_75%)] dark:opacity-[0.32] dark:contrast-100 dark:invert-0 dark:mix-blend-screen"
        />
      </div>
      <h1 aria-label={QUOTE.srLabel} className="font-sans font-medium text-foreground">
        <motion.span className={`${LINE} text-foreground`} {...reveal(0)}>
          {QUOTE.lines[0]}
        </motion.span>
        <motion.span className={`${LINE} text-muted-foreground`} {...reveal(0.12)}>
          {QUOTE.lines[1]}
        </motion.span>
        <motion.span
          className="mt-3 block font-serif text-[clamp(2.25rem,1rem+4.4vw,4.5rem)] font-normal italic leading-[1.15] tracking-[-0.02em] sm:mt-4"
          {...reveal(0.24)}
        >
          {QUOTE.lead}{' '}
          {/* Below 640px the pill gets its own centred line, so it doesn't jump between lines as the word width changes. */}
          <span className="max-sm:mt-1 max-sm:flex max-sm:justify-center">
            <TextFlip words={QUOTE.words} className="sm:ml-[0.1em]" />
          </span>
        </motion.span>
      </h1>
      <motion.p
        className="mt-8 max-w-[600px] text-balance sm:mt-10 text-base leading-7 text-muted-foreground sm:text-lg"
        {...reveal(tail)}
      >
        Find out who follows back. Your export never leaves your device.
      </motion.p>
      <motion.div className="mt-8 flex flex-wrap items-center justify-center gap-4" {...reveal(tail)}>
        <ButtonLink to="/upload" size="lg" trailingIcon={ArrowRight}>
          Upload your export
        </ButtonLink>
        <ButtonLink to="/docs" variant="ghost" size="lg" trailingIcon={ArrowRight}>
          How to get your export
        </ButtonLink>
      </motion.div>
    </main>
  )
}
