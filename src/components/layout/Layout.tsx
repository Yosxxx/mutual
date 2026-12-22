import type { MouseEvent } from 'react'
import { Suspense, useLayoutEffect } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router'
import { ToastProvider } from '@/components/ui/Toast'
import { Nav } from './Nav'
import { OverlayScrollbar } from './OverlayScrollbar'

function skipToMain(e: MouseEvent<HTMLAnchorElement>) {
  const main = document.querySelector<HTMLElement>('main')
  if (!main) return
  e.preventDefault()
  if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1')
  main.focus()
  main.scrollIntoView()
}

/** A new page opens at the top. Back and forward keep the browser's own scroll position. */
function useScrollToTop() {
  const { pathname } = useLocation()
  const type = useNavigationType()

  useLayoutEffect(() => {
    if (type !== 'POP') window.scrollTo(0, 0)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a page change scrolls, not a tab or filter change
  }, [pathname])
}

/** App shell: skip link, nav, routed page (pages render their own <main>), toast viewport. */
export function Layout() {
  useScrollToTop()

  return (
    <ToastProvider>
      <a
        href="#main"
        onClick={skipToMain}
        className="sr-only z-50 rounded-full bg-primary text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <Nav />
      <OverlayScrollbar />
      <Suspense fallback={null}>
        <Outlet />
      </Suspense>
    </ToastProvider>
  )
}
