import { Moon, Sun } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { useTheme } from '@/lib/theme'
import { Badge } from '@/components/ui/Badge'
import { IconButton } from '@/components/ui/IconButton'
import { Logo } from '@/components/ui/Logo'
import { NavLink } from '@/components/ui/NavLink'
import { Tooltip } from '@/components/ui/Tooltip'

export function Nav() {
  const { theme, toggleTheme } = useTheme()
  const { pathname } = useLocation()
  const uploadActive = pathname.startsWith('/upload') || pathname.startsWith('/results')
  const dark = theme === 'dark'

  return (
    <header className="mx-auto flex h-20 w-full max-w-[1200px] items-center justify-between gap-4 px-6 max-[359px]:gap-2 sm:h-24">
      <Link to="/" aria-label="mutual home" className="inline-flex h-11 items-center rounded-sm">
        <Logo />
      </Link>
      <nav aria-label="Main" className="flex items-center gap-4 max-[359px]:gap-2 sm:gap-8">
        <NavLink to="/docs">Docs</NavLink>
        <NavLink to="/upload" active={uploadActive}>
          Upload
        </NavLink>
        <Tooltip content="Coming soon" className="hidden md:inline-flex">
          {/* Disabled link: focusable so the tooltip is reachable by keyboard. */}
          <span
            role="link"
            aria-disabled="true"
            tabIndex={0}
            className="inline-flex h-9 cursor-not-allowed items-center gap-2 rounded-sm text-sm text-muted-foreground"
          >
            Search by username
            <Badge>Soon</Badge>
          </span>
        </Tooltip>
        <span aria-hidden className="hidden h-5 w-px bg-border md:block" />
        <IconButton
          aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={toggleTheme}
        >
          {dark ? <Sun aria-hidden /> : <Moon aria-hidden />}
        </IconButton>
      </nav>
    </header>
  )
}
