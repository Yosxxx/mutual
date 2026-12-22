import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> {
  /** Required accessible name. */
  'aria-label': string
  children: ReactNode
}

/** Round, hairline-bordered icon button (40px, 44px on touch screens). */
export function IconButton({ className, type = 'button', children, ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex size-10 pointer-coarse:size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border text-foreground transition-[color,background-color,border-color,opacity,transform] duration-150 ease-out-soft hover:border-input hover:bg-accent active:scale-95 disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
