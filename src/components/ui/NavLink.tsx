import type { ReactNode } from 'react'
import { NavLink as RouterNavLink } from 'react-router'
import { cn } from '@/lib/utils'

interface NavLinkProps {
  to: string
  children: ReactNode
  /** Force the active state (e.g. Upload is active on /results). */
  active?: boolean
  className?: string
}

const base =
  'relative inline-flex h-9 pointer-coarse:h-11 items-center rounded-sm px-1 text-sm underline-offset-[6px] transition-[color,text-decoration-color] decoration-1 hover:text-foreground hover:underline'

/** Nav link: muted by default, foreground + medium + dot when active. */
export function NavLink({ to, children, active, className }: NavLinkProps) {
  return (
    <RouterNavLink
      to={to}
      end
      className={({ isActive }) => {
        const on = active ?? isActive
        return cn(base, on ? 'font-medium text-foreground' : 'text-muted-foreground', className)
      }}
    >
      {({ isActive }) => {
        const on = active ?? isActive
        return (
          <>
            {children}
            {on && <span aria-hidden className="absolute -bottom-0.5 pointer-coarse:bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-foreground" />}
          </>
        )
      }}
    </RouterNavLink>
  )
}
