import { cva, type VariantProps } from 'class-variance-authority'
import { ArrowUpRight, type LucideIcon } from 'lucide-react'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode, Ref } from 'react'
import { Link, type LinkProps } from 'react-router'
import { cn } from '@/lib/utils'

export const buttonVariants = cva(
  'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-[color,background-color,border-color,opacity,transform] duration-150 ease-out-soft active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground hover:bg-primary-hover',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary-hover',
        outline: 'border border-input bg-transparent text-foreground hover:border-muted-foreground hover:bg-accent',
        ghost: 'bg-transparent text-foreground hover:bg-accent',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive-hover',
      },
      size: {
        sm: 'h-8 px-3.5 text-[13px]',
        md: 'h-10 px-5 text-sm',
        lg: 'h-12 px-6 text-[15px]',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

type BaseProps = VariantProps<typeof buttonVariants> & {
  /** Icon rendered after the label (e.g. ArrowRight). */
  trailingIcon?: LucideIcon
  /** Icon rendered before the label. */
  leadingIcon?: LucideIcon
  children?: ReactNode
}

function Content({ leadingIcon: Lead, trailingIcon: Trail, children }: BaseProps) {
  return (
    <>
      {Lead && <Lead aria-hidden />}
      {children}
      {Trail && <Trail aria-hidden />}
    </>
  )
}

export type ButtonProps = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & { ref?: Ref<HTMLButtonElement> }

export function Button({
  variant,
  size,
  trailingIcon,
  leadingIcon,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props}>
      <Content leadingIcon={leadingIcon} trailingIcon={trailingIcon}>
        {children}
      </Content>
    </button>
  )
}

export type ButtonLinkProps = BaseProps & Omit<LinkProps, 'children'>

/** Router link styled as a button. */
export function ButtonLink({ variant, size, trailingIcon, leadingIcon, className, children, ...props }: ButtonLinkProps) {
  return (
    <Link className={cn(buttonVariants({ variant, size }), className)} {...props}>
      <Content leadingIcon={leadingIcon} trailingIcon={trailingIcon}>
        {children}
      </Content>
    </Link>
  )
}

export type ButtonAnchorProps = BaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> & {
    /** Show the ↗ icon and open in a new tab (default true). */
    external?: boolean
  }

/** External link styled as a button. Opens in a new tab with a trailing ↗ by default. */
export function ButtonAnchor({
  variant,
  size,
  trailingIcon,
  leadingIcon,
  external = true,
  className,
  children,
  ...props
}: ButtonAnchorProps) {
  return (
    <a
      className={cn(buttonVariants({ variant, size }), className)}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...props}
    >
      <Content leadingIcon={leadingIcon} trailingIcon={trailingIcon ?? (external ? ArrowUpRight : undefined)}>
        {children}
      </Content>
    </a>
  )
}
