import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'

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
      className="mx-auto flex w-full max-w-[1200px] flex-col items-center px-6 pb-24 pt-16 text-center sm:pt-24 lg:pt-[140px]"
    >
      <motion.h1 className="font-sans font-medium tracking-[-0.04em] text-foreground" {...reveal(0)}>
        <span className="block text-[clamp(3rem,12vw+0.5rem,6rem)] leading-[1.05]">Who doesn't</span>
        <span className="block pb-2 font-serif text-[clamp(3.5rem,14vw+0.5rem,7rem)] font-normal italic leading-[1.15] tracking-[-0.02em]">
          follow you back?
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
