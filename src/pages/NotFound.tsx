import { useEffect } from 'react'
import { ArrowRight } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'

export default function NotFound() {
  useEffect(() => {
    document.title = 'Not found · mutual.'
  }, [])

  return (
    <main id="main" className="mx-auto flex max-w-[1200px] flex-col items-center px-6 pb-24 pt-24 text-center sm:pt-32">
      <h1 className="text-[clamp(2rem,6vw,3rem)] font-medium leading-tight tracking-tight">Page not found.</h1>
      <p className="mt-4 max-w-[420px] text-lg text-muted-foreground">
        That page doesn’t exist, or it moved somewhere else.
      </p>
      <ButtonLink to="/" size="lg" trailingIcon={ArrowRight} className="mt-10">
        Back to home
      </ButtonLink>
    </main>
  )
}
