import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { TextFlip } from '@/components/ui/TextFlip'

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

const LINE = 'text-[clamp(2rem,5vw+0.5rem,3.5rem)] leading-[1.08] tracking-[-0.04em] text-balance'

export default function Home() {
  const reduce = useReducedMotion()

  useEffect(() => {
    document.title = 'mutual.'
  }, [])

  const reveal = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 8 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.35, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] as const },
        }

  return (
    <main
      id="main"
      className="mx-auto flex w-full max-w-[1200px] flex-col items-center px-6 pb-24 pt-12 text-center sm:pt-16 lg:pt-20"
    >
      <motion.h1
        aria-label={QUOTE.srLabel}
        className="font-sans font-medium text-foreground"
        {...reveal(0)}
      >
        <span className={`${LINE} block text-foreground`}>{QUOTE.lines[0]}</span>
        <span className={`${LINE} block text-muted-foreground`}>{QUOTE.lines[1]}</span>
        <span className="mt-2 block text-balance font-serif text-[clamp(2.75rem,8vw+0.5rem,6rem)] font-normal italic leading-[1.2] tracking-[-0.02em]">
          {QUOTE.lead}{' '}
          <TextFlip words={QUOTE.words} className="ml-[0.1em]" />
        </span>
      </motion.h1>
      <motion.p
        className="mt-10 max-w-[600px] text-balance text-lg leading-8 text-muted-foreground sm:text-xl"
        {...reveal(1)}
      >
        Upload your Instagram data export to see your mutuals, your fans, and everyone who never followed back. Nothing
        ever leaves your device.
      </motion.p>
      <motion.div className="mt-12 flex flex-wrap items-center justify-center gap-4" {...reveal(2)}>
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
