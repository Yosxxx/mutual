import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export const badgeVariants = cva(
  'inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium leading-none whitespace-nowrap',
  {
    variants: {
      variant: {
        brand: 'bg-brand-muted text-brand',
        success: 'bg-success-muted text-success',
        warning: 'bg-warning-muted text-warning',
        secondary: 'bg-secondary text-secondary-foreground',
        destructive: 'bg-destructive-muted text-destructive',
      },
    },
    defaultVariants: { variant: 'secondary' },
  },
)

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>

/** Static label. Not interactive. */
export function Badge({ variant, className, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}
