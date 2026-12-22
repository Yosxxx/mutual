import { useEffect } from 'react'
import { ArrowRight } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { PageMessage } from '@/components/ui/PageTitle'

export default function NotFound() {
  useEffect(() => {
    document.title = 'Not found · mutual'
  }, [])

  return (
    <PageMessage
      title="Page not found."
      lead="That page doesn’t exist, or it moved somewhere else."
      action={
        <ButtonLink to="/" size="lg" trailingIcon={ArrowRight}>
          Back to home
        </ButtonLink>
      }
    />
  )
}
