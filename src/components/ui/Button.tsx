import { cva, type VariantProps } from 'class-variance-authority'
import { ArrowUpRight, type LucideIcon } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-[color,background-color,border-color,opacity,transform] duration-150 ease-out-soft active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground hover:bg-primary-hover',
        outline: 'border border-input bg-transparent text-foreground hover:border-muted-foreground hover:bg-accent',
        ghost: 'bg-transparent text-foreground hover:bg-accent',
      },
      size: {
        tool: 'h-9 pointer-coarse:h-11 px-3 text-sm', // the Results toolbar
        md: 'h-10 pointer-coarse:h-11 px-5 text-sm',
        lg: 'h-12 px-6 text-[15px]',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

/** Shared by the buttons below, which look the same but render a <button>, a router link or an external link. */
interface ButtonLook extends VariantProps<typeof buttonVariants> {
  /** Icon before the label. */
  leadingIcon?: LucideIcon
  /** Icon after the label. */
  trailingIcon?: LucideIcon
  children: ReactNode
}

function Label({
  leadingIcon: Leading,
  trailingIcon: Trailing,
  children,
}: Pick<ButtonLook, 'leadingIcon' | 'trailingIcon' | 'children'>) {
  return (
    <>
      {Leading && <Leading aria-hidden />}
      {children}
      {Trailing && <Trailing aria-hidden />}
    </>
  )
}

export function Button({
  variant,
  size,
  leadingIcon,
  trailingIcon,
  className,
  children,
  ...props
}: ButtonLook & ComponentProps<'button'>) {
  return (
    <button type="button" className={cn(buttonVariants({ variant, size }), className)} {...props}>
      <Label leadingIcon={leadingIcon} trailingIcon={trailingIcon}>
        {children}
      </Label>
    </button>
  )
}

/** Link to another page of the app. */
export function ButtonLink({
  variant,
  size,
  leadingIcon,
  trailingIcon,
  className,
  children,
  ...props
}: ButtonLook & ComponentProps<typeof Link>) {
  return (
    <Link className={cn(buttonVariants({ variant, size }), className)} {...props}>
      <Label leadingIcon={leadingIcon} trailingIcon={trailingIcon}>
        {children}
      </Label>
    </Link>
  )
}

/** Link to another site: opens in a new tab and ends with ↗. */
export function ButtonAnchor({
  variant,
  size,
  className,
  children,
  ...props
}: VariantProps<typeof buttonVariants> & ComponentProps<'a'>) {
  return (
    <a
      target="_blank"
      rel="noopener noreferrer"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      <Label trailingIcon={ArrowUpRight}>{children}</Label>
    </a>
  )
}
