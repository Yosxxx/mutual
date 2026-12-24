import { useEffect } from 'react'
import { ArrowRight } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { TextFlip } from '@/components/ui/TextFlip'

const QUOTE = {
  lines: ['Behind every follow, someone’s watching.', 'Some are real. Most are not.'],
  lead: 'Every profile is a',
  words: [
    { text: 'loyal.', className: 'text-success' },
    { text: 'fake.', className: 'text-warning' },
    { text: 'ghost.', className: 'text-brand' },
    { text: 'watcher.', className: 'text-brand' },
  ],
  srLabel:
    'Behind every follow, someone’s watching. Some are real. Most are not. Every profile is loyal, fake, a ghost, or a watcher.',
}

// Lead-in lines stay small so 'Every profile is a' carries the emphasis; on phones each fits on one or two short lines.
const LINE = 'block text-[clamp(1rem,0.55rem+1.7vw,1.75rem)] leading-[1.3] tracking-[-0.025em] text-balance'

export default function Home() {
  useEffect(() => {
    document.title = 'mutual'
  }, [])

  return (
    // The bottom padding equals the nav height, so the block sits in the exact middle of the window.
    <main
      id="main"
      className="mx-auto flex min-h-[calc(100svh-5rem)] w-full max-w-[1320px] flex-col items-center justify-center px-6 pb-20 text-center sm:min-h-[calc(100svh-6rem)] sm:pb-24"
    >
      <h1 aria-label={QUOTE.srLabel} className="font-sans font-medium text-foreground">
        <span className={`${LINE} text-foreground`}>{QUOTE.lines[0]}</span>
        <span className={`${LINE} text-muted-foreground`}>{QUOTE.lines[1]}</span>
        <span className="mt-3 block font-serif text-[clamp(2.25rem,1rem+4.4vw,4.5rem)] font-normal italic leading-[1.15] tracking-[-0.02em] sm:mt-4">
          {QUOTE.lead}{' '}
          {/* Below 640px the pill gets its own centred line, so it doesn't jump between lines as the word width changes. */}
          <span className="max-sm:mt-1 max-sm:flex max-sm:justify-center">
            <TextFlip words={QUOTE.words} className="sm:ml-[0.1em]" />
          </span>
        </span>
      </h1>
      <p className="mt-8 max-w-[600px] text-balance sm:mt-10 text-base leading-7 text-muted-foreground sm:text-lg">
        Find out who follows back. Your export never leaves your device.
      </p>
      {/* Equal widths, so the gap between the buttons falls on the page's centre line. */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <ButtonLink to="/docs" variant="outline" size="lg" trailingIcon={ArrowRight}>
          How to get your export
        </ButtonLink>
        <ButtonLink to="/upload" size="lg" trailingIcon={ArrowRight} className="max-sm:order-first">
          Upload your export
        </ButtonLink>
      </div>
    </main>
  )
}
