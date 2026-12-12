import { CircleCheck, SearchX } from 'lucide-react'
import type { ReactNode } from 'react'

interface EmptyStateProps {
  variant: 'all-clear' | 'no-matches'
  title: string
  description?: string
  /** Usually a Button / ButtonLink. */
  action?: ReactNode
}

/** Centered message with a round muted icon. */
export function EmptyState({ variant, title, description, action }: EmptyStateProps) {
  const Icon = variant === 'all-clear' ? CircleCheck : SearchX
  return (
    <div className="flex flex-col items-center px-4 py-16 text-center sm:py-24">
      <span aria-hidden className="mb-6 inline-flex size-12 items-center justify-center rounded-full bg-muted text-foreground">
        <Icon className="size-5" />
      </span>
      <h2 className="text-[15px] font-medium text-foreground">{title}</h2>
      {description && <p className="mt-2 max-w-md text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
